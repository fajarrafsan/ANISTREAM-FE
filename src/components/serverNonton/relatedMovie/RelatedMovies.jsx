import { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import MovieCard from "./MovieCard";
import "./watch-movies.css";

const EMPTY = [];

export default function RelatedMovies({ movies = EMPTY }) {
    const headingId = useId();
    const railId = useId();
    const listRef = useRef(null);
    const [edges, setEdges] = useState({ back: false, forward: false });
    const titles = Array.isArray(movies) ? movies.filter(Boolean) : EMPTY;

    useEffect(() => {
        const list = listRef.current;
        if (!list) return;

        function measure() {
            const back = list.scrollLeft > 2;
            const forward = list.scrollLeft < list.scrollWidth - list.clientWidth - 2;
            setEdges((current) => current.back === back && current.forward === forward ? current : { back, forward });
        }

        measure();
        const resize = new ResizeObserver(measure);
        resize.observe(list);
        list.addEventListener("scroll", measure, { passive: true });

        return () => {
            resize.disconnect();
            list.removeEventListener("scroll", measure);
        };
    }, [titles.length]);

    function move(direction) {
        const list = listRef.current;
        if (!list) return;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        list.scrollBy({ left: direction * list.clientWidth * .8, behavior: reduceMotion ? "instant" : "smooth" });
    }

    if (!titles.length) return null;

    return (
        <section className="watch-movies" aria-labelledby={headingId}>
            <header className="watch-movies-head">
                <h2 id={headingId}>Film anime</h2>
                {(edges.back || edges.forward) && (
                    <div className="watch-movies-controls">
                        <button type="button" aria-label="Geser film ke kiri" aria-controls={railId} aria-disabled={!edges.back} onClick={() => move(-1)}>
                            <ChevronLeft size={19} aria-hidden="true" />
                        </button>
                        <button type="button" aria-label="Geser film ke kanan" aria-controls={railId} aria-disabled={!edges.forward} onClick={() => move(1)}>
                            <ChevronRight size={19} aria-hidden="true" />
                        </button>
                    </div>
                )}
            </header>

            <ul className="watch-movies-rail" id={railId} ref={listRef} aria-labelledby={headingId} tabIndex={0}>
                {titles.map((movie, index) => <MovieCard key={(movie.animeId || movie.title) + "-" + index} movie={movie} />)}
            </ul>
        </section>
    );
}
