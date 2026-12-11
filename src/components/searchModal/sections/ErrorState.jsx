import { CircleAlert, RotateCcw } from "lucide-react";

export default function ErrorState({ onRetry }) {
    return (
        <div className="search-status search-status-error" role="alert">
            <CircleAlert size={22} strokeWidth={1.6} aria-hidden="true" />
            <div>
                <strong>Pencarian gagal</strong>
                <p>Terjadi kendala saat memuat hasil.</p>
            </div>
            {onRetry && (
                <button type="button" className="search-retry-action" onClick={onRetry}>
                    <RotateCcw size={14} strokeWidth={1.8} aria-hidden="true" />
                    Coba lagi
                </button>
            )}
        </div>
    );
}
