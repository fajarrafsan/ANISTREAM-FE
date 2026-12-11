import { ArrowUpRight, CircleAlert, LoaderCircle, Play, RotateCw, X } from "lucide-react";

export function PlaybackStatus({ children }) {
    return (
        <div className="watch-video-overlay watch-video-status" role="status">
            <LoaderCircle className="watch-player-spinner" size={20} aria-hidden="true" />
            <p>{children}</p>
        </div>
    );
}

export function PlaybackError({ url, onRetry, blocked = false }) {
    return (
        <div className="watch-video-overlay watch-video-message">
            <CircleAlert size={22} aria-hidden="true" />
            <div>
                <h2>{blocked ? "Server tidak dapat diputar di sini" : "Video gagal dimuat"}</h2>
                <p role="alert">{blocked ? "Pilih server lain atau buka pemutar di tab baru." : "Coba lagi atau pilih server lain."}</p>
            </div>
            <div className="watch-video-message-actions">
                {onRetry && (
                    <button type="button" className="watch-video-action" onClick={onRetry}>
                        <RotateCw size={15} aria-hidden="true" /> Coba lagi
                    </button>
                )}
                {url && (
                    <a className="watch-video-action" href={url} target="_blank" rel="noopener noreferrer">
                        Buka di tab baru <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                )}
            </div>
        </div>
    );
}

export function EmptyState({ hasServers }) {
    return (
        <div className="watch-video-overlay watch-video-message">
            <h2>Video belum tersedia</h2>
            <p>{hasServers ? "Coba pilih server pemutaran." : "Sumber video untuk episode ini belum tersedia."}</p>
        </div>
    );
}

export function NextEpisodeOverlay({ nextEpisode, onNavigate, onClose }) {
    return (
        <div className="watch-video-overlay watch-video-message">
            <h2>Episode selesai</h2>
            <div className="watch-video-message-actions">
                <button
                    type="button"
                    className="watch-video-action"
                    onClick={() => onNavigate(`/episode/${encodeURIComponent(nextEpisode.episodeId)}`)}
                >
                    <Play size={15} aria-hidden="true" /> Episode berikutnya
                </button>
                <button type="button" className="watch-video-action" onClick={onClose} aria-label="Tutup pilihan episode">
                    <X size={16} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}
