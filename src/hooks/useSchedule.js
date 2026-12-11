import { useEffect, useState } from "react";
import { api } from "../api/axios";
import { normalizeSchedule } from "../components/jadwal/scheduleData";

const emptySchedule = {};

export default function useSchedule() {
    const [result, setResult] = useState(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const { data: response } = await api.get("/anime/schedule", { signal: controller.signal });
                const payload = response?.data;
                if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("Format jadwal tidak valid.");

                const loadedAt = Date.now();
                if (!controller.signal.aborted) {
                    setResult({ loadedAt, schedule: normalizeSchedule(payload, loadedAt), error: null });
                }
            } catch {
                if (!controller.signal.aborted) setResult({ error: "Jadwal belum bisa dimuat." });
            }
        }

        load();
        return () => controller.abort();
    }, [attempt]);

    function retry() {
        setResult(null);
        setAttempt((value) => value + 1);
    }

    return {
        schedule: result?.schedule ?? emptySchedule,
        loadedAt: result?.loadedAt ?? 0,
        loading: result === null,
        error: result?.error,
        retry,
    };
}
