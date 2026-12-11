import { ArrowLeft, RotateCw } from "lucide-react";
import "./watch-video.css";

export default function ErrorState({ error, onBack, onRetry }) {
    return (
        <div className="watch-video-stage">
            <div className="watch-video-overlay watch-video-message">
                <h2>Episode gagal dimuat</h2>
                <p role="alert">{typeof error === "string" && error ? error : "Data episode belum dapat ditampilkan."}</p>
                <div className="watch-video-message-actions">
                    {onBack && <button type="button" className="watch-video-action" onClick={onBack}><ArrowLeft size={15} aria-hidden="true" /> Kembali</button>}
                    <button type="button" className="watch-video-action" onClick={onRetry || (() => window.location.reload())}>
                        <RotateCw size={15} aria-hidden="true" /> Coba lagi
                    </button>
                </div>
            </div>
        </div>
    );
}
