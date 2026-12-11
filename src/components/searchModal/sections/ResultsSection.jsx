import { Search } from "lucide-react";
import AnimeItem from "../components/AnimeItem";

export default function ResultsSection({ results, query, onSelectAnime }) {
    return (
        <section className="search-section" aria-labelledby="search-results-title">
            <header className="search-section-head">
                <div className="search-section-heading search-section-heading-results">
                    <Search size={15} strokeWidth={1.8} aria-hidden="true" />
                    <div>
                        <h2 id="search-results-title">{results.length} hasil</h2>
                        <p title={query}>“{query}”</p>
                    </div>
                </div>
            </header>

            <ul className="search-list" aria-label={`Hasil pencarian untuk ${query}`}>
                {results.map((anime, index) => (
                    <li key={anime.animeId ?? `${anime.title}-${index}`}>
                        <AnimeItem anime={anime} onClick={() => onSelectAnime(anime)} />
                    </li>
                ))}
            </ul>
        </section>
    );
}
