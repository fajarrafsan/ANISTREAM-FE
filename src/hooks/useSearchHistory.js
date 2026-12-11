import { useCallback, useState, useEffect } from "react";
import { api } from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function useSearchHistory() {
    const { isLoggedIn, isLoading: authLoading } = useAuth();
    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(isLoggedIn);

    useEffect(() => {
        if (!isLoggedIn || authLoading) return;
        const controller = new AbortController();

        async function load() {
            setHistoryLoading(true);
            try {
                const res = await api.get("/search-history", { signal: controller.signal });
                if (!controller.signal.aborted) setHistory(res.data.data ?? []);
            } catch (error) {
                if (!controller.signal.aborted) console.warn("[useSearchHistory] Gagal ambil history:", error.message);
            } finally {
                if (!controller.signal.aborted) setHistoryLoading(false);
            }
        }

        load();
        return () => controller.abort();
    }, [authLoading, isLoggedIn]);

    const saveHistory = useCallback(async ({ keyword, animeId, title, poster, type }) => {
        try {
            await api.post("/search-history", { keyword, animeId, title, poster, type });
        } catch (error) {
            console.warn("[useSearchHistory] Gagal simpan history:", error.message);
        }
    }, []);

    const deleteOne = useCallback(async (id) => {
        try {
            await api.delete(`/search-history/${id}`);
            setHistory(prev => prev.filter(h => h.id !== id));
        } catch (error) {
            console.warn("[useSearchHistory] Gagal hapus history:", error.message);
        }
    }, []);

    const deleteAll = useCallback(async () => {
        try {
            await api.delete("/search-history/all");
            setHistory([]);
        } catch (error) {
            console.warn("[useSearchHistory] Gagal hapus semua history:", error.message);
        }
    }, []);

    return { history, historyLoading, saveHistory, deleteOne, deleteAll };
}
