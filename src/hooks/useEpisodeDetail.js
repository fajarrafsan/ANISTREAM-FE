import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/axios";

const pending = { episode: null, loading: true, error: null };

export default function useEpisodeDetail() {
    const { episodeId } = useParams();
    const [result, setResult] = useState(null);
    const [request, setRequest] = useState(0);

    useEffect(() => {
        if (!episodeId) return;
        const controller = new AbortController();

        async function load() {
            try {
                const response = await api.get(`/anime/episode/${encodeURIComponent(episodeId)}`, { signal: controller.signal });
                const episode = response.data?.data;
                if (!episode?.title && !episode?.animeId) throw new Error("Data episode tidak tersedia.");
                if (!controller.signal.aborted) setResult({ episodeId, episode, loading: false, error: null });
            } catch (error) {
                if (controller.signal.aborted) return;
                setResult({
                    episodeId,
                    episode: null,
                    loading: false,
                    error: error.response?.status === 404
                        ? "Episode ini tidak ditemukan."
                        : "Episode belum bisa dimuat. Silakan coba lagi.",
                });
            }
        }

        load();
        return () => controller.abort();
    }, [episodeId, request]);

    function retry() {
        setResult(null);
        setRequest((attempt) => attempt + 1);
    }

    return { ...(result && result.episodeId === episodeId ? result : pending), retry };
}
