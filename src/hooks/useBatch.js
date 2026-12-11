import { useState, useEffect } from "react";
import { getBatchListApi, getBatchDetailApi } from "../api/batchApi";

const pendingList = { items: [], pagination: null, loading: true, error: null };

export function useBatchList(page = 1) {
    const [result, setResult] = useState(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const response = await getBatchListApi(page, controller.signal);
                if (!Array.isArray(response?.data)) throw new Error("Data batch tidak valid.");
                if (!controller.signal.aborted) {
                    setResult({ page, attempt, items: response.data, pagination: response.pagination ?? null, loading: false, error: null });
                }
            } catch {
                if (!controller.signal.aborted) {
                    setResult({ ...pendingList, page, attempt, loading: false, error: "Daftar batch belum bisa dimuat." });
                }
            }
        }

        load();
        return () => controller.abort();
    }, [page, attempt]);

    const current = result?.page === page && result.attempt === attempt ? result : pendingList;
    return { ...current, refetch: () => setAttempt((previous) => previous + 1) };
}

export function useBatchDetail(batchId) {
    const [batch, setBatch] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!batchId) return;
        let cancelled = false;

        (async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await getBatchDetailApi(batchId);
                if (!cancelled) setBatch(res?.data ?? null);
            } catch (err) {
                if (!cancelled) setError("Gagal memuat detail batch.");
                console.warn("[useBatchDetail]", err.message);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => { cancelled = true; };
    }, [batchId]);

    return { batch, loading, error };
}
