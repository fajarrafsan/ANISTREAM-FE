import { PlaybackStatus } from "./PlayerOverlays";
import "./watch-video.css";

export default function LoadingState() {
    return (
        <div className="watch-video-stage">
            <PlaybackStatus>Memuat episode…</PlaybackStatus>
        </div>
    );
}
