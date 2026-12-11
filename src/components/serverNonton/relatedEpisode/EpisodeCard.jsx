import { useState } from "react";
import { Clapperboard, Play } from "lucide-react";
import { Link } from "react-router-dom";

function Thumbnail({ source }) {
    const [failedSource, setFailedSource] = useState(null);

    return (
        <span className="watch-episode-thumbnail" aria-hidden="true">
            <Clapperboard size={16} strokeWidth={1.6} />
            {source && source !== failedSource && (
                <img key={source} src={source} alt="" loading="lazy" onError={() => setFailedSource(source)} />
            )}
        </span>
    );
}

export default function EpisodeCard({ episode, onWatch }) {
    const { id, isCurrent, title, poster, releaseDate, duration } = episode;
    const metadata = [isCurrent && "Sedang diputar", releaseDate, duration].filter(Boolean).join(" · ");
    const content = (
        <>
            <Thumbnail source={poster} />
            <span className="watch-episode-copy">
                <strong title={title}>{title}</strong>
                {metadata && <small>{metadata}</small>}
            </span>
            {id && <Play className="watch-episode-icon" size={15} fill="currentColor" aria-hidden="true" />}
        </>
    );

    return (
        <li>
            {id ? (
                <Link
                    to={"/episode/" + encodeURIComponent(id)}
                    className="watch-episode-row"
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={onWatch}
                >
                    {content}
                </Link>
            ) : (
                <div className="watch-episode-row">{content}</div>
            )}
        </li>
    );
}
