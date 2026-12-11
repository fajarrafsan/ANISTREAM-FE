import { useState } from "react";
import { ChevronRight, ImageOff, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { getCatalogStatus } from "./catalogStatus";
import "./catalog-cards.css";

const releaseUnits = {
    second: "detik",
    minute: "menit",
    minut: "menit",
    hour: "jam",
    day: "hari",
    week: "minggu",
    month: "bulan",
    year: "tahun",
};

function formatRelease(value) {
    if (typeof value !== "string") return "";
    return value.trim()
        .replace(/\b(seconds?|minutes?|minuts?|hours?|days?|weeks?|months?|years?)\b/gi, (unit) => releaseUnits[unit.toLowerCase().replace(/s$/, "")])
        .replace(/\s+ago$/i, " yang lalu");
}

function Poster({ source }) {
    const [image, setImage] = useState(null);
    const state = source ? (image?.source === source ? image.state : "loading") : "unavailable";

    return (
        <div className="catalog-card-art" aria-hidden="true" data-poster-state={state}>
            {state !== "ready" && <ImageOff size={23} strokeWidth={1.6} />}
            {source && state !== "unavailable" && (
                <img
                    key={source}
                    src={source}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    data-ready={state === "ready"}
                    onLoad={() => setImage({ source, state: "ready" })}
                    onError={() => setImage({ source, state: "unavailable" })}
                />
            )}
        </div>
    );
}

export default function MovieCard({ anime, variant = "default", viewMode = "grid", onClick }) {
    const isList = viewMode === "list";
    const recent = variant === "recent";
    const title = anime.title || "Judul belum tersedia";
    const animeId = String(anime.animeId ?? "").trim();
    const score = String(anime.score ?? "").replace(/^[★☆]\s*/, "").trim();
    const numericScore = Number(score.replace(",", "."));
    const showScore = Number.isFinite(numericScore) && numericScore > 0;
    const type = typeof anime.type === "string" && anime.type.trim().toLowerCase() === "movie" ? "Film" : anime.type;
    const status = getCatalogStatus(anime.status);
    const statusLabel = status === "Sedang tayang" ? "Tayang" : status;
    const episodes = recent ? anime.episodes : anime.totalEpisodes;
    const episodeLabel = episodes ? recent ? `Ep ${episodes}` : `${episodes} ep` : "";
    const metadata = (recent
        ? [episodeLabel, formatRelease(anime.releasedOn)]
        : [type, anime.year, episodeLabel || statusLabel]
    ).filter(Boolean).join(" · ");
    const genres = isList && Array.isArray(anime.genres) ? anime.genres.slice(0, 3).filter(Boolean).join(" · ") : "";
    const hasAction = Boolean(animeId || onClick);

    const content = (
        <>
            <Poster source={anime.poster} />
            <div className="catalog-card-copy">
                <h3 className="catalog-card-title" title={title}>{title}</h3>
                {(metadata || showScore) && (
                    <p className="catalog-card-meta">
                        {metadata && <span title={metadata} className="catalog-card-description">{metadata}</span>}
                        {showScore && (
                            <span className="catalog-card-score"><Star size={13} aria-hidden="true" /> <span className="sr-only">Skor </span>{score}</span>
                        )}
                    </p>
                )}
                {genres && <p className="catalog-card-genres" title={genres}>{genres}</p>}
            </div>
            {isList && hasAction && <ChevronRight className="catalog-card-arrow" size={17} aria-hidden="true" />}
        </>
    );

    return (
        <article className="catalog-card" data-view={isList ? "list" : "grid"}>
            {animeId ? (
                <Link className="catalog-card-entry" aria-label={title} to={`/anime/detail/${encodeURIComponent(animeId)}`}>
                    {content}
                </Link>
            ) : onClick ? (
                <button type="button" className="catalog-card-entry" aria-label={title} onClick={onClick}>{content}</button>
            ) : (
                <div className="catalog-card-entry">{content}</div>
            )}
        </article>
    );
}
