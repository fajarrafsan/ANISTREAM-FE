import { useId, useState } from "react";
import { ChevronRight, ImageOff, Star } from "lucide-react";
import { Link } from "react-router-dom";

function SchedulePoster({ poster }) {
    const [loadedSource, setLoadedSource] = useState(null);
    const loaded = Boolean(poster && loadedSource === poster);

    return (
        <div className="schedule-poster" aria-hidden="true">
            {!loaded && <ImageOff size={16} />}
            {poster && <img src={poster} alt="" loading="lazy" decoding="async" data-loaded={loaded || undefined} onLoad={() => setLoadedSource(poster)} />}
        </div>
    );
}

function formatRemaining(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor(seconds / 3600) % 24;
    const minutes = Math.floor(seconds / 60) % 60;
    if (days) return `${days}h ${hours}j`;
    if (hours) return `${hours}j ${minutes}m`;
    if (minutes) return `${minutes}m ${seconds % 60}d`;
    return `${seconds} dtk`;
}

export default function ScheduleCard({ anime, now }) {
    const titleId = useId();
    const airtimeId = useId();
    const remaining = anime.airsAt === null ? null : Math.ceil((anime.airsAt - now) / 1000);
    const aired = remaining !== null && remaining <= 0;
    const score = String(anime.score ?? "").replace(/^[★☆]\s*/, "").trim();
    const hasScore = /^\d+(?:[.,]\d+)?$/.test(score) && Number(score.replace(",", ".")) > 0;
    const genres = anime.genres.slice(0, 2).join(" · ");
    const type = typeof anime.type === "string" && anime.type.toLowerCase() === "movie" ? "Film" : anime.type;
    const animeId = typeof anime.animeId === "string" ? anime.animeId.trim() : "";
    const content = (
        <>
            <div id={airtimeId} className="schedule-airtime" data-aired={aired || undefined}>
                {anime.time ? <time dateTime={anime.time}>{anime.time}</time>
                    : <span>{aired ? "Tayang" : remaining !== null ? formatRemaining(remaining) : "Jam menyusul"}</span>}
            </div>
            <SchedulePoster poster={anime.poster} />
            <div className="schedule-card-details">
                <h3 id={titleId}>{anime.title}</h3>
                {(type || genres || hasScore) && (
                    <p className="schedule-card-meta">
                        {type && <span>{type}</span>}
                        {hasScore && <span className="schedule-score"><Star size={13} aria-hidden="true" /><span className="sr-only">Skor </span>{score}</span>}
                        {genres && <span className="schedule-card-genres">{genres}</span>}
                    </p>
                )}
            </div>
            {animeId && <ChevronRight className="schedule-card-arrow" size={16} aria-hidden="true" />}
        </>
    );

    return (
        <li className="schedule-item">
            {animeId ? (
                <Link className="schedule-card" to={`/anime/detail/${encodeURIComponent(animeId)}`} aria-labelledby={titleId} aria-describedby={airtimeId}>
                    {content}
                </Link>
            ) : <div className="schedule-card">{content}</div>}
        </li>
    );
}
