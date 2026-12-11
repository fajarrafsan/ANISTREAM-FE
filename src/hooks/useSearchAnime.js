import { useState, useCallback, useEffect, useRef } from "react";
import { api } from "../api/axios";
import { mapSearchAnimeList } from "../mappers/AnimeMapper";

const idle = { phase: "idle", results: [] };

export default function useAnimeSearch() {
    const [query, setQueryState] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [preview, setPreview] = useState(idle);
    const abortRef = useRef(null);
    const keywordRef = useRef("");

    const cancelSearch = useCallback(() => {
        abortRef.current?.abort();
        abortRef.current = null;
    }, []);

    useEffect(() => cancelSearch, [cancelSearch]);

    const setQuery = useCallback((value) => {
        setQueryState(value);
        const trimmed = value.trim();
        if (trimmed === keywordRef.current) return;
        keywordRef.current = trimmed;
        cancelSearch();
        setPreview(idle);
    }, [cancelSearch]);

    const openSearch = useCallback(() => {
        setIsOpen(true);
    }, []);

    const closeSearch = useCallback(() => {
        cancelSearch();
        setPreview((current) => current.phase === "loading" ? idle : current);
        setIsOpen(false);
    }, [cancelSearch]);

    const resetSearch = useCallback(() => {
        cancelSearch();
        keywordRef.current = "";
        setQueryState("");
        setPreview(idle);
        setIsOpen(false);
    }, [cancelSearch]);

    const searchAnime = useCallback(async (keyword) => {
        const trimmed = keyword.trim();
        if (trimmed.length < 2 || trimmed !== keywordRef.current) return;

        cancelSearch();
        const controller = new AbortController();
        abortRef.current = controller;
        setPreview({ phase: "loading", results: [] });

        try {
            const response = await api.get("/anime/search", {
                params: { q: trimmed },
                signal: controller.signal,
            });

            if (controller.signal.aborted) return;

            const list = response.data?.data?.animeList ?? [];
            setPreview({ phase: "results", results: mapSearchAnimeList(list) });
        } catch {
            if (!controller.signal.aborted) setPreview({ phase: "error", results: [] });
        }
    }, [cancelSearch]);

    return {
        query,
        setQuery,
        isOpen,
        ...preview,
        openSearch,
        searchAnime,
        closeSearch,
        resetSearch,
    };
}
