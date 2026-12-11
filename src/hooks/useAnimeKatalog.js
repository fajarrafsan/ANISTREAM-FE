import { useEffect, useState } from "react";
import { api } from "../api/axios";

const pending = { data: [], pagination: null, loading: true, error: null };

function catalogPath(tab, page, order, genreId) {
    const params = new URLSearchParams({ page: String(page) });
    if (genreId) return `/anime/genres/${encodeURIComponent(genreId)}?${params}`;
    if (tab === "all") return "/anime/all";
    if (tab === "complete" || tab === "ongoing") params.set("order", order);
    return `/anime/${tab}?${params}`;
}

export default function useAnimeCatalog({ tab, page, order, genreId }) {
    const path = catalogPath(tab, page, order, genreId);
    const [result, setResult] = useState(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const response = await api.get(path, { signal: controller.signal });
                const { data, pagination } = response.data ?? {};
                if (!Array.isArray(data)) throw new Error("Data katalog tidak valid.");
                if (!controller.signal.aborted) {
                    setResult({ path, attempt, data, pagination: pagination ?? null, loading: false, error: null });
                }
            } catch {
                if (!controller.signal.aborted) {
                    setResult({ ...pending, path, attempt, loading: false, error: "Katalog belum bisa dimuat." });
                }
            }
        }

        load();
        return () => controller.abort();
    }, [path, attempt]);

    const current = result?.path === path && result.attempt === attempt ? result : pending;
    return { ...current, retry: () => setAttempt((previous) => previous + 1) };
}
