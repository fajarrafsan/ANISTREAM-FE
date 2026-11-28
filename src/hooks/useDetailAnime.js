import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/axios';
import { getAnimeTitle } from '../utils/animeDetailUtils';

export default function useAnimeDetail() {
    const { slug } = useParams();
    const [result, setResult] = useState({ slug: null, anime: null, loading: true, error: null, notFound: false });

    useEffect(() => {
        if (!slug) return;
        const controller = new AbortController();

        const fetchData = async () => {
            try {
                const response = await api.get(`/anime/detail/${encodeURIComponent(slug)}`, {
                    signal: controller.signal,
                });
                const anime = response.data?.data;
                if (controller.signal.aborted) return;
                const title = getAnimeTitle(anime, '');
                if (typeof title !== 'string' || !title.trim()) {
                    setResult({ slug, anime: null, loading: false, error: 'Data anime tidak tersedia.', notFound: true });
                    return;
                }
                setResult({ slug, anime, loading: false, error: null, notFound: false });
            } catch (error) {
                if (controller.signal.aborted) return;
                setResult({ slug, anime: null, loading: false, notFound: error.response?.status === 404,
                    error: error.response?.data?.message || error.message || 'Terjadi kesalahan' });
            }
        };

        fetchData();
        return () => controller.abort();
    }, [slug]); 

    // Do not expose the previous title/content while another slug is loading.
    return result.slug === slug ? result : { anime: null, loading: true, error: null, notFound: false };
}
