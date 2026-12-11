import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { isDirectVideoUrl, isEmbeddableUrl } from "../../../utils/playerUtils";
import { EmptyState, NextEpisodeOverlay, PlaybackError, PlaybackStatus } from "./PlayerOverlays";
import ServerSelector from "./ServerSelector";
import VideoControls from "./VideoControls";
import "./watch-video.css";

const REPORT_EVERY = 10;
const NO_SERVERS = [];

function validStreamUrl(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
        const url = new URL(value);
        return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch {
        return null;
    }
}

function resumeVideo(video, position, resumed, lastReport) {
    if (!video || video.readyState < 1 || resumed.current || !Number.isFinite(video.duration)) return;
    if (video.currentTime > 1 || !video.paused) {
        resumed.current = true;
        return;
    }

    if (position > 5 && position < video.duration - 15) {
        resumed.current = true;
        video.currentTime = position;
        lastReport.current = position;
    }
}

function NativeStream({ url, episode, positionRef, resumeFrom, onProgress, navigate }) {
    const videoRef = useRef(null);
    const stageRef = useRef(null);
    const hideTimerRef = useRef(null);
    const resumed = useRef(false);
    const lastReport = useRef(0);
    const [playing, setPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [muted, setMuted] = useState(false);
    const [rate, setRate] = useState(1);
    const [fullscreen, setFullscreen] = useState(false);
    const [waiting, setWaiting] = useState(false);
    const [failed, setFailed] = useState(false);
    const [controlsVisible, setControlsVisible] = useState(true);
    const [nextVisible, setNextVisible] = useState(false);
    const nextEpisode = episode?.nextEpisode;

    useEffect(() => {
        resumeVideo(videoRef.current, positionRef.current ?? resumeFrom, resumed, lastReport);
    }, [positionRef, resumeFrom]);

    useEffect(() => {
        const video = videoRef.current;
        const updateFullscreen = () => setFullscreen(
            document.fullscreenElement === stageRef.current || Boolean(video?.webkitDisplayingFullscreen)
        );
        document.addEventListener("fullscreenchange", updateFullscreen);
        video?.addEventListener("webkitbeginfullscreen", updateFullscreen);
        video?.addEventListener("webkitendfullscreen", updateFullscreen);
        return () => {
            document.removeEventListener("fullscreenchange", updateFullscreen);
            video?.removeEventListener("webkitbeginfullscreen", updateFullscreen);
            video?.removeEventListener("webkitendfullscreen", updateFullscreen);
            clearTimeout(hideTimerRef.current);
        };
    }, []);

    function revealControls() {
        setControlsVisible(true);
        clearTimeout(hideTimerRef.current);
        if (videoRef.current?.paused === false) {
            hideTimerRef.current = setTimeout(() => setControlsVisible(false), 4000);
        }
    }

    function togglePlayback() {
        const video = videoRef.current;
        if (!video || failed) return;
        if (video.paused) video.play().catch(() => {});
        else video.pause();
    }

    function seek(time) {
        const video = videoRef.current;
        if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
        const next = Math.max(0, Math.min(video.duration, time));
        resumed.current = true;
        video.currentTime = next;
        positionRef.current = next;
        setCurrentTime(next);
    }

    function skip(amount) {
        seek((videoRef.current?.currentTime ?? 0) + amount);
    }

    function changeVolume(nextVolume) {
        const video = videoRef.current;
        if (!video) return;
        video.volume = nextVolume;
        video.muted = nextVolume === 0;
        setVolume(video.volume);
        setMuted(video.muted);
    }

    function toggleMute() {
        const video = videoRef.current;
        if (!video) return;
        if (video.volume === 0) video.volume = .7;
        video.muted = !muted && volume > 0;
        setMuted(video.muted);
    }

    function changeRate(nextRate) {
        if (!videoRef.current) return;
        videoRef.current.playbackRate = nextRate;
        setRate(nextRate);
    }

    async function toggleFullscreen() {
        const video = videoRef.current;
        try {
            if (document.fullscreenElement === stageRef.current) await document.exitFullscreen();
            else if (video?.webkitDisplayingFullscreen) video.webkitExitFullscreen?.();
            else if (stageRef.current?.requestFullscreen) await stageRef.current.requestFullscreen();
            else video?.webkitEnterFullscreen?.();
        } catch {
            // Some embedded browsing contexts reject programmatic fullscreen.
        }
    }

    function report(video) {
        if (!Number.isFinite(video.currentTime) || (video.currentTime === 0 && !Number.isFinite(video.duration))) return;
        lastReport.current = video.currentTime;
        onProgress?.({ currentTime: video.currentTime, duration: video.duration });
    }

    function updateTime(video) {
        const time = video.currentTime;
        if (!Number.isFinite(time)) return;
        setCurrentTime(time);
        if (time > 0 || resumed.current) positionRef.current = time;
        if (Math.abs(time - lastReport.current) >= REPORT_EVERY) report(video);
    }

    function handleKeyDown(event) {
        if (failed || nextVisible || event.altKey || event.metaKey || event.ctrlKey ||
            event.target.closest("button, input, select, a")) return;
        const key = event.key.toLowerCase();
        switch (key) {
            case " ":
            case "k": togglePlayback(); break;
            case "arrowright": skip(10); break;
            case "arrowleft": skip(-10); break;
            case "arrowup": changeVolume(Math.min(1, volume + .1)); break;
            case "arrowdown": changeVolume(Math.max(0, volume - .1)); break;
            case "m": toggleMute(); break;
            case "f": toggleFullscreen(); break;
            default: return;
        }
        revealControls();
        event.preventDefault();
    }

    return (
        <div
            className="watch-video-native"
            ref={stageRef}
            tabIndex={0}
            role="region"
            aria-label="Pemutar video"
            data-controls-visible={controlsVisible}
            onKeyDown={handleKeyDown}
            onPointerMove={revealControls}
        >
            <video
                ref={videoRef}
                src={url}
                poster={episode?.poster}
                playsInline
                preload="metadata"
                onClick={(event) => {
                    if (event.nativeEvent.pointerType === "touch" && playing && !controlsVisible) {
                        revealControls();
                        return;
                    }
                    togglePlayback();
                }}
                onDoubleClick={toggleFullscreen}
                onLoadedMetadata={(event) => {
                    const video = event.currentTarget;
                    setDuration(video.duration);
                    resumeVideo(video, positionRef.current ?? resumeFrom, resumed, lastReport);
                }}
                onDurationChange={(event) => setDuration(event.currentTarget.duration)}
                onTimeUpdate={(event) => updateTime(event.currentTarget)}
                onVolumeChange={(event) => {
                    setVolume(event.currentTarget.volume);
                    setMuted(event.currentTarget.muted);
                }}
                onPlay={() => {
                    setPlaying(true);
                    setNextVisible(false);
                    revealControls();
                }}
                onPause={(event) => {
                    setPlaying(false);
                    setWaiting(false);
                    revealControls();
                    if (!event.currentTarget.ended) report(event.currentTarget);
                }}
                onEnded={(event) => {
                    report(event.currentTarget);
                    if (nextEpisode?.episodeId) setNextVisible(true);
                }}
                onWaiting={() => setWaiting(true)}
                onCanPlay={() => setWaiting(false)}
                onPlaying={() => setWaiting(false)}
                onError={() => {
                    setFailed(true);
                    setWaiting(false);
                    setPlaying(false);
                }}
            />

            {failed ? (
                <PlaybackError onRetry={() => {
                    setFailed(false);
                    setWaiting(false);
                    resumed.current = false;
                    videoRef.current?.load();
                }} />
            ) : nextVisible ? (
                <NextEpisodeOverlay nextEpisode={nextEpisode} onNavigate={navigate} onClose={() => setNextVisible(false)} />
            ) : (
                <>
                    {waiting && playing && <PlaybackStatus>Memuat video…</PlaybackStatus>}
                    {!playing && <div className="watch-central-play">
                        <button type="button" aria-label="Putar video" onClick={togglePlayback}>
                            <Play size={22} fill="currentColor" aria-hidden="true" />
                        </button>
                    </div>}
                    <VideoControls
                        isPlaying={playing}
                        currentTime={currentTime}
                        duration={duration}
                        volume={volume}
                        isMuted={muted}
                        rate={rate}
                        isFullscreen={fullscreen}
                        togglePlayback={togglePlayback}
                        toggleMute={toggleMute}
                        seek={seek}
                        skip={skip}
                        changeVolume={changeVolume}
                        changeRate={changeRate}
                        toggleFullscreen={toggleFullscreen}
                    />
                </>
            )}
        </div>
    );
}

function EmbedStream({ url, title }) {
    const [state, setState] = useState("loading");
    const [attempt, setAttempt] = useState(0);

    if (state === "error") {
        return <PlaybackError url={url} onRetry={() => {
            setState("loading");
            setAttempt((current) => current + 1);
        }} />;
    }

    return (
        <>
            <iframe
                key={attempt}
                src={url}
                title={title}
                allowFullScreen
                allow="autoplay; fullscreen; encrypted-media; picture-in-picture; web-share"
                sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"
                onLoad={() => setState("ready")}
                onError={() => setState("error")}
            />
            {state === "loading" && <PlaybackStatus>Memuat pemutar…</PlaybackStatus>}
        </>
    );
}

export default function VideoPlayer({
    episode,
    activeStreamUrl,
    selectedServer,
    pendingServerId,
    serverLoading,
    onChangeServer,
    hideInternalBack = false,
    onProgress,
    resumeFrom = 0,
}) {
    const navigate = useNavigate();
    const positionRef = useRef(null);
    const availableServers = episode?.servers ?? NO_SERVERS;
    const url = validStreamUrl(activeStreamUrl);
    const isDirect = isDirectVideoUrl(url);
    const isEmbeddable = !isDirect && isEmbeddableUrl(url);

    function handleServerClick(id, resolution, title) {
        if (!serverLoading && selectedServer?.serverId !== id) onChangeServer(id, resolution, title);
    }

    return (
        <div className="watch-video">
            {!hideInternalBack && (
                <button type="button" className="watch-video-back" onClick={() => {
                    if (episode?.animeId) navigate(`/anime/detail/${encodeURIComponent(episode.animeId)}`);
                    else navigate(-1);
                }}>
                    <ArrowLeft size={17} aria-hidden="true" /> Detail anime
                </button>
            )}
            <div className="watch-video-stage">
                {isDirect ? (
                    <NativeStream key={url} url={url} episode={episode} positionRef={positionRef} resumeFrom={resumeFrom} onProgress={onProgress} navigate={navigate} />
                ) : isEmbeddable ? (
                    <EmbedStream key={url} url={url} title={episode?.title ?? "Pemutar episode"} />
                ) : url ? (
                    <PlaybackError url={url} blocked />
                ) : !serverLoading && (
                    <EmptyState hasServers={availableServers.length > 0} />
                )}
                {serverLoading && <PlaybackStatus>Memuat server…</PlaybackStatus>}
            </div>
            <ServerSelector
                availableServers={availableServers}
                selectedServer={selectedServer}
                pendingServerId={pendingServerId}
                serverLoading={serverLoading}
                handleServerClick={handleServerClick}
            />
        </div>
    );
}
