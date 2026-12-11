import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/axios';
import { getAnimeTitle } from '../utils/animeDetailUtils';

const pending = { anime: null, loading: true, error: null, notFound: false };

export default function useAnimeDetail() {
    const { slug } = useParams();
    const [result, setResult] = useState({ slug: null, ...pending });
    const [request, setRequest] = useState(0);

    useEffect(() => {
        if (!slug) return;
        const controller = new AbortController();

        const fetchData = async () => {
            try {
                const response = await api.get(`/anime/detail/${encodeURIComponent(slug)}`, {
                    signal: controller.signal,
                });
                if (controller.signal.aborted) return;
                const anime = response.data?.data;
                const title = getAnimeTitle(anime, '');
                if (typeof title !== 'string' || !title.trim()) {
                    setResult({ slug, anime: null, loading: false, error: "Anime ini tidak ditemukan.", notFound: true });
                    return;
                }
                setResult({ slug, anime, loading: false, error: null, notFound: false });
            } catch (error) {
                if (controller.signal.aborted) return;
                const notFound = error.response?.status === 404;
                setResult({ slug, anime: null, loading: false, notFound,
                    error: notFound ? "Anime ini tidak ditemukan." : "Ada gangguan saat memuat detail anime." });
            }
        };

        fetchData();
        return () => controller.abort();
    }, [slug, request]);

    function retry() {
        setResult({ slug, ...pending });
        setRequest((current) => current + 1);
    }

    // Do not expose the previous title/content while another slug is loading.
    const current = result.slug === slug ? result : pending;
    return { ...current, retry };
}
