import { useEffect, useState } from "react";
import { api } from "../api/axios";

const pending = { items: [], loading: true, failed: false };

export default function useHomeFeed(path, map) {
    const [result, setResult] = useState(pending);
    const [request, setRequest] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const response = await api.get(path, { signal: controller.signal });
                const data = response.data?.data;
                if (!Array.isArray(data)) throw new Error("Data beranda tidak valid.");
                if (!controller.signal.aborted) setResult({ items: map(data), loading: false, failed: false });
            } catch {
                if (!controller.signal.aborted) setResult({ items: [], loading: false, failed: true });
            }
        }

        load();
        return () => controller.abort();
    }, [path, map, request]);

    function retry() {
        setResult(pending);
        setRequest((version) => version + 1);
    }

    return { ...result, retry };
}
