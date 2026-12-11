import { Play } from "lucide-react";
import { Link } from "react-router-dom";

export default function EpisodeCard({ episode, onWatch }) {
    const { title, slug } = episode;
    const path = slug ? "/episode/" + encodeURIComponent(slug) : null;

    return (
        <li>
            {path ? (
                <Link to={path} className="detail-episode-row" aria-label={"Tonton " + title} onClick={(event) => onWatch(event, path)}>
                    <Play size={16} fill="currentColor" aria-hidden="true" />
                    <span className="detail-episode-title" title={title}>{title}</span>
                </Link>
            ) : (
                <div className="detail-episode-row detail-episode-unavailable">
                    <span>
                        <span className="detail-episode-title" title={title}>{title}</span>
                        <small>Belum tersedia</small>
                    </span>
                </div>
            )}
        </li>
    );
}
