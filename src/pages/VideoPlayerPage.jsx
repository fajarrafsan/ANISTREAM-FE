import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowUp, ChevronLeft, ChevronRight, Download, MessageCircle, X } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import BrandLogo from "../components/brand/BrandLogo";
import CommentsTab from "../components/animeDetail/comments/CommentsTab";
import DownloadSection from "../components/serverNonton/DownloadSection";
import EpisodeInfo from "../components/serverNonton/EpisodeInfo";
import RelatedEpisodes from "../components/serverNonton/relatedEpisode/RelatedEpisodes";
import RelatedMovies from "../components/serverNonton/relatedMovie/RelatedMovies";
import ErrorState from "../components/serverNonton/videoPlayer/ErrorState";
import LoadingState from "../components/serverNonton/videoPlayer/LoadingState";
import VideoPlayer from "../components/serverNonton/videoPlayer/VideoPlayer";
import useComments from "../hooks/useComments";
import useEpisodeDetail from "../hooks/useEpisodeDetail";
import useWatchHistory from "../hooks/useWatchHistory";
import { normalizeEpisodeId } from "../utils/relatedUtils";
import { findDefaultServer } from "../utils/playerUtils";
import { api } from "../api/axios";
import "../styles/watch-page.css";

function episodePath(id) {
    return `/episode/${encodeURIComponent(id)}`;
}

function EpisodeNavigation({ episode, showDownloads, showComments }) {
    const previous = episode.hasPrevEpisode === false ? null : episode.prevEpisode?.episodeId;
    const next = episode.hasNextEpisode === false ? null : episode.nextEpisode?.episodeId;

    if (!previous && !next && !showDownloads && !showComments) return null;

    return (
        <nav className="watch-navigation" aria-label="Navigasi episode">
            {(previous || next) && (
                <div className="watch-neighbors">
                    {previous && (
                        <Link className="watch-button" to={episodePath(previous)} aria-label="Episode sebelumnya">
                            <ChevronLeft size={17} aria-hidden="true" /> Sebelumnya
                        </Link>
                    )}
                    {next && (
                        <Link className="watch-button watch-button-primary" to={episodePath(next)} aria-label="Episode berikutnya">
                            Berikutnya <ChevronRight size={17} aria-hidden="true" />
                        </Link>
                    )}
                </div>
            )}
            {(showDownloads || showComments) && (
                <div className="watch-section-links">
                    {showDownloads && <a href="#download-section" className="watch-jump"><Download size={16} aria-hidden="true" /> Unduh</a>}
                    {showComments && <a href="#comments-section" className="watch-jump"><MessageCircle size={16} aria-hidden="true" /> Komentar</a>}
                </div>
            )}
        </nav>
    );
}

function WatchEpisode({ episode, currentId, animeSlug, theaterMode, onToggleTheater, history, historyReady, saveHistory }) {
    const [streamUrl, setStreamUrl] = useState(episode.defaultStreamingUrl || null);
    const [selectedServer, setSelectedServer] = useState(null);
    const [pendingServerId, setPendingServerId] = useState(null);
    const [serverError, setServerError] = useState("");
    const pendingServer = useRef(null);
    const activeServerId = useRef(null);
    const recorded = useRef(false);

    const title = typeof episode.title === "string" ? episode.title : "";
    const number = currentId.match(/-episode-(\d+(?:[.,]\d+)?)/i)?.[1]
        ?? title.match(/\b(?:episode|ep\.?)\s*(\d+(?:[.,]\d+)?)/i)?.[1];
    const episodeLabel = number ? `Episode ${number}` : "Episode";
    const titleWithoutEpisode = title.replace(/\s*[-–—:]?\s*\b(?:episode|ep\.?)\s*\d.*$/i, "").trim();
    const animeTitle = titleWithoutEpisode || animeSlug.replaceAll("-", " ") || title || "Tonton anime";
    const showDownloads = episode.downloadFormats?.length > 0;
    const showComments = Boolean(animeSlug);
    const commentsApi = useComments(animeSlug || null);

    const historyMeta = useMemo(() => ({
        animeId: animeSlug,
        episodeId: currentId,
        title: animeTitle,
        episodeTitle: episodeLabel,
        poster: episode.poster || null,
    }), [animeSlug, currentId, animeTitle, episodeLabel, episode.poster]);

    const historyEntry = history.find((entry) => entry.episodeId === currentId);
    const resumeFrom = historyEntry?.progressSeconds ?? 0;

    useEffect(() => {
        if (!historyReady || recorded.current || !historyMeta.animeId || !currentId) return;
        recorded.current = true;
        // A metadata-only write can reset saved progress on the current API.
        if (!historyEntry) saveHistory(historyMeta);
    }, [currentId, historyEntry, historyMeta, historyReady, saveHistory]);

    const handleProgress = useCallback(({ currentTime, duration }) => {
        if (!historyMeta.animeId || !Number.isFinite(currentTime)) return;
        recorded.current = true;
        saveHistory({
            ...historyMeta,
            progressSeconds: Math.floor(currentTime),
            durationSeconds: Number.isFinite(duration) ? Math.floor(duration) : undefined,
        });
    }, [historyMeta, saveHistory]);

    const changeServer = useCallback(async (serverId, resolution, name) => {
        if (serverId == null || serverId === activeServerId.current || serverId === pendingServer.current?.serverId) return;
        pendingServer.current?.controller.abort();
        const controller = new AbortController();
        pendingServer.current = { serverId, controller };
        setPendingServerId(serverId);
        setServerError("");

        try {
            const response = await api.get(`/anime/server/${encodeURIComponent(serverId)}`, { signal: controller.signal });
            const url = response.data?.data?.url;
            if (typeof url !== "string" || !/^https?:$/.test(new URL(url).protocol)) throw new Error("Stream tidak tersedia");
            if (controller.signal.aborted) return;
            activeServerId.current = serverId;
            setStreamUrl(url);
            setSelectedServer({ serverId, resolution, name });
        } catch {
            if (!controller.signal.aborted) setServerError(`Server ${name || "yang dipilih"} belum bisa dimuat. Coba pilih server lain.`);
        } finally {
            if (pendingServer.current?.controller === controller) {
                pendingServer.current = null;
                if (!controller.signal.aborted) setPendingServerId(null);
            }
        }
    }, []);

    useEffect(() => {
        const defaultServer = findDefaultServer(Array.isArray(episode.servers) ? episode.servers : []);
        if (defaultServer) changeServer(defaultServer.serverId, defaultServer.resolution, defaultServer.name);
        return () => {
            const request = pendingServer.current;
            pendingServer.current = null;
            request?.controller.abort();
        };
    }, [changeServer, episode.servers]);

    return (
        <>
            <EpisodeInfo episode={episode} animeTitle={animeTitle} episodeLabel={episodeLabel} theaterMode={theaterMode} onToggleTheater={onToggleTheater} />
            <div className="watch-grid" data-theater={theaterMode}>
                <section id="watch-player" className="watch-screen" aria-label="Pemutar episode">
                    <VideoPlayer
                        key={currentId}
                        episode={episode}
                        activeStreamUrl={streamUrl}
                        selectedServer={selectedServer}
                        serverLoading={pendingServerId !== null}
                        pendingServerId={pendingServerId}
                        onChangeServer={changeServer}
                        hideInternalBack
                        onProgress={handleProgress}
                        resumeFrom={resumeFrom}
                    />
                    {serverError && (
                        <div className="watch-server-error">
                            <p role="alert">{serverError}</p>
                            <button type="button" className="watch-icon-button" aria-label="Tutup pesan server" onClick={() => setServerError("")}>
                                <X size={16} aria-hidden="true" />
                            </button>
                        </div>
                    )}
                    <EpisodeNavigation episode={episode} showDownloads={showDownloads} showComments={showComments} />
                </section>
                <RelatedEpisodes episodes={episode.recommendedEpisodes} currentEpisodeId={currentId} />
            </div>
            <div className="watch-more">
                {episode.synopsis && (
                    <details className="watch-synopsis">
                        <summary>Sinopsis</summary>
                        <p>{episode.synopsis}</p>
                        {episode.genres?.length > 0 && <small>{episode.genres.join(" · ")}</small>}
                    </details>
                )}
                {episode.movies?.length > 0 && <RelatedMovies movies={episode.movies} />}
                {showDownloads && <DownloadSection formats={episode.downloadFormats} />}
                {showComments && <section id="comments-section" aria-label="Komentar"><CommentsTab commentsApi={commentsApi} detail /></section>}
                <a href="#watch-player" className="watch-jump watch-return"><ArrowUp size={16} aria-hidden="true" /> Ke pemutar</a>
            </div>
        </>
    );
}

export default function VideoPlayerPage() {
    const navigate = useNavigate();
    const { episodeId } = useParams();
    const currentId = normalizeEpisodeId(episodeId);
    const { episode, loading, error, retry } = useEpisodeDetail();
    const { history, historyReady, saveHistory } = useWatchHistory();
    const [theaterMode, setTheaterMode] = useState(false);
    const animeSlug = episode?.animeId || currentId.replace(/-episode-\d+.*$/i, "");
    const detailUrl = animeSlug ? `/anime/detail/${encodeURIComponent(animeSlug)}` : "/";

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [episodeId]);

    return (
        <div className="watch-page">
            <header className="watch-header">
                <div className="watch-shell watch-header-row">
                    <Link to={detailUrl} className="watch-back">
                        <ArrowLeft size={18} aria-hidden="true" /> {animeSlug ? "Detail anime" : "Beranda"}
                    </Link>
                    <Link to="/" className="watch-brand" aria-label="Rafsanime — beranda"><BrandLogo /></Link>
                </div>
            </header>
            <div className="watch-shell watch-content">
                {loading ? <LoadingState /> : error ? <ErrorState error={error} onRetry={retry} onBack={() => navigate(detailUrl)} /> : (
                    <WatchEpisode
                        key={currentId}
                        episode={episode}
                        currentId={currentId}
                        animeSlug={animeSlug}
                        theaterMode={theaterMode}
                        onToggleTheater={() => setTheaterMode((active) => !active)}
                        history={history}
                        historyReady={historyReady}
                        saveHistory={saveHistory}
                    />
                )}
            </div>
        </div>
    );
}
