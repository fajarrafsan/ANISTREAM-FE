import AnimeCards from "./AnimeCard/AnimeCards";

export default function AnimeGrid({ animes, railRef, railId, labelledBy }) {
    return (
        <ul className="home-collection-grid" ref={railRef} id={railId} aria-labelledby={labelledBy} tabIndex={0}>
            {animes.map((anime, index) => (
                <li key={anime.animeId ?? anime.id ?? index}>
                    <AnimeCards anime={anime} />
                </li>
            ))}
        </ul>
    );
}
