import { useState } from "react";
import { Film } from "lucide-react";
import { Link } from "react-router-dom";

function Poster({ source }) {
    const [failed, setFailed] = useState(false);

    return (
        <div className="watch-movie-poster" aria-hidden="true">
            <Film size={24} strokeWidth={1.6} />
            {source && !failed && (
                <img src={source} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />
            )}
        </div>
    );
}

export default function MovieCard({ movie }) {
    const title = movie.title || "Film anime";
    const id = typeof movie.animeId === "string" ? movie.animeId.trim() : "";
    const metadata = [movie.releaseDate, movie.status, movie.rating].filter(Boolean);
    const genres = movie.genreList?.slice(0, 2).map((genre) => typeof genre === "string" ? genre : genre.title).filter(Boolean);
    const content = (
        <>
            <Poster key={movie.poster} source={movie.poster} />
            <h3 title={title}>{title}</h3>
            {metadata.length > 0 && <p>{metadata.join(" · ")}</p>}
            {genres?.length > 0 && <p>{genres.join(" / ")}</p>}
        </>
    );

    return (
        <li>
            {id ? (
                <Link to={"/anime/detail/" + encodeURIComponent(id)} className="watch-movie-card">
                    {content}
                </Link>
            ) : (
                <div className="watch-movie-card">{content}</div>
            )}
        </li>
    );
}
