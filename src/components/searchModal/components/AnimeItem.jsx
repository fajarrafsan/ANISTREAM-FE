import { useState } from "react";
import { ImageOff, Star } from "lucide-react";
import "../search-lists.css";

function SearchPoster({ poster }) {
    const [image, setImage] = useState(null);
    const status = image?.source === poster ? image?.status : null;

    return (
        <span className="search-poster" aria-hidden="true">
            {status !== "loaded" && <ImageOff className="search-poster-fallback" size={17} strokeWidth={1.6} />}
            {poster && status !== "failed" && (
                <img
                    key={poster}
                    src={poster}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    data-loaded={status === "loaded" || undefined}
                    onLoad={() => setImage({ source: poster, status: "loaded" })}
                    onError={() => setImage({ source: poster, status: "failed" })}
                />
            )}
        </span>
    );
}

function normalizeLabel(value) {
    return String(value ?? "").trim().replace(/\s+/g, " ").toLocaleLowerCase("id-ID");
}

export default function AnimeItem({ anime, keyword = "", onClick }) {
    const title = anime.title || "Judul tidak tersedia";
    const keywordLabel = keyword.trim();
    const showKeyword = keywordLabel && normalizeLabel(keywordLabel) !== normalizeLabel(title);
    const score = String(anime.score ?? "").replace(/^[★☆]\s*/, "").trim();

    return (
        <button type="button" className="search-result-row" onClick={onClick}>
            <SearchPoster poster={anime.poster} />

            <span className="search-result-copy">
                <span className="search-result-title" title={title}>{title}</span>
                <span className="search-result-meta">
                    {anime.type && <span>{anime.type}</span>}
                    {showKeyword && <span className="search-history-keyword">“{keywordLabel}”</span>}
                    {score && (
                        <span className="search-result-score">
                            <Star size={12} strokeWidth={1.8} aria-hidden="true" />
                            <span className="sr-only">Skor </span>{score}
                        </span>
                    )}
                </span>
            </span>
        </button>
    );
}
