import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, ImageOff, Star } from "lucide-react";

export default function BatchCard({ batch, eager = false }) {
    const [failedPoster, setFailedPoster] = useState(null);
    const title = batch.title?.trim() || "Judul belum tersedia";
    const poster = batch.poster && batch.poster !== failedPoster ? batch.poster : null;
    const score = String(batch.score ?? "").replace(/^[★☆]\s*/, "").trim();
    const numericScore = Number(score.replace(",", "."));
    const hasScore = Number.isFinite(numericScore) && numericScore > 0;
    const status = batch.status?.trim();
    let statusLabel = status;
    if (/^(completed|complete|selesai|tamat)$/i.test(status)) statusLabel = "Tamat";
    if (/^(ongoing|berjalan|sedang tayang)$/i.test(status)) statusLabel = "Tayang";
    const type = /^movie$/i.test(batch.type) ? "Film" : batch.type;
    const metadata = [type, statusLabel].filter(Boolean).join(" · ");
    const genres = Array.isArray(batch.genres) ? batch.genres.filter(Boolean).join(" · ") : "";

    return (
        <Link
            to={`/batch/${encodeURIComponent(batch.batchId)}`}
            aria-label={`Lihat unduhan ${title}`}
            className="batch-entry"
        >
            <div className="batch-entry-art" aria-hidden="true">
                <ImageOff size={22} strokeWidth={1.55} />
                {poster && (
                    <img
                        key={poster}
                        src={poster}
                        alt=""
                        loading={eager ? "eager" : "lazy"}
                        decoding="async"
                        onError={() => setFailedPoster(poster)}
                    />
                )}
            </div>
            <div className="batch-entry-copy">
                <h3 title={title}>{title}</h3>
                {(metadata || hasScore) && (
                    <p className="batch-entry-meta">
                        {metadata && <span>{metadata}</span>}
                        {hasScore && (
                            <span className="batch-entry-score">
                                <Star size={13} aria-hidden="true" /><span className="sr-only">Skor </span>{score}
                            </span>
                        )}
                    </p>
                )}
                {genres && <p className="batch-entry-genres" title={genres}>{genres}</p>}
            </div>
            <ChevronRight className="batch-entry-arrow" size={16} strokeWidth={1.8} aria-hidden="true" />
        </Link>
    );
}
