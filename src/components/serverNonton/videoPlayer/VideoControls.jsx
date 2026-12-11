import { Maximize, Minimize, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX } from "lucide-react";
import { formatTime } from "../../../utils/playerUtils";

const speeds = [.5, .75, 1, 1.25, 1.5, 1.75, 2];

function MediaButton({ icon: Icon, label, children, onClick, disabled }) {
    return (
        <button type="button" className="watch-media-control" onClick={onClick} disabled={disabled} aria-label={label} title={label}>
            <Icon size={18} aria-hidden="true" />
            {children}
        </button>
    );
}

export default function VideoControls({
    isPlaying, currentTime, duration, volume, isMuted, rate, isFullscreen,
    togglePlayback, toggleMute, seek, skip, changeVolume, changeRate, toggleFullscreen,
}) {
    const seekable = duration > 0 && Number.isFinite(duration);
    const time = seekable ? Math.min(currentTime, duration) : currentTime;

    return (
        <div className="watch-video-controls">
            <div className="watch-video-timeline">
                <input
                    className="watch-media-range"
                    type="range"
                    aria-label="Posisi pemutaran"
                    aria-valuetext={seekable ? `${formatTime(time)} dari ${formatTime(duration)}` : "Durasi belum tersedia"}
                    min={0}
                    max={seekable ? duration : 1}
                    step="any"
                    value={seekable ? time : 0}
                    style={{ "--watch-range-filled": `${seekable ? time * 100 / duration : 0}%` }}
                    disabled={!seekable}
                    onChange={(event) => seek(Number(event.target.value))}
                />
                <span className="watch-video-time">
                    {formatTime(time)}{seekable && <> / {formatTime(duration)}</>}
                </span>
            </div>

            <div className="watch-video-actions">
                <div className="watch-video-primary">
                    <MediaButton label={isPlaying ? "Jeda" : "Putar"} icon={isPlaying ? Pause : Play} onClick={togglePlayback} />
                    <MediaButton label="Mundur 10 detik" icon={RotateCcw} onClick={() => skip(-10)} disabled={!seekable}>
                        <span className="watch-media-skip-number" aria-hidden="true">10</span>
                    </MediaButton>
                    <MediaButton label="Maju 10 detik" icon={RotateCw} onClick={() => skip(10)} disabled={!seekable}>
                        <span className="watch-media-skip-number" aria-hidden="true">10</span>
                    </MediaButton>
                    <div className="watch-video-volume">
                        <MediaButton label={isMuted ? "Aktifkan suara" : "Bisukan"} icon={isMuted ? VolumeX : Volume2} onClick={toggleMute} />
                        <input
                            className="watch-media-range watch-volume-slider"
                            aria-label="Volume"
                            type="range"
                            min={0}
                            max={1}
                            step=".05"
                            value={isMuted ? 0 : volume}
                            style={{ "--watch-range-filled": `${isMuted ? 0 : volume * 100}%` }}
                            onChange={(event) => changeVolume(Number(event.target.value))}
                        />
                    </div>
                </div>

                <div className="watch-video-secondary">
                    <select className="watch-media-rate" aria-label="Kecepatan pemutaran" value={rate} onChange={(event) => changeRate(Number(event.target.value))}>
                        {speeds.map((speed) => <option key={speed} value={speed}>{speed}×</option>)}
                    </select>
                    <MediaButton label={isFullscreen ? "Keluar dari layar penuh" : "Layar penuh"} icon={isFullscreen ? Minimize : Maximize} onClick={toggleFullscreen} />
                </div>
            </div>
        </div>
    );
}
