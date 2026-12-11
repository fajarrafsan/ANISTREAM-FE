import { ArrowRight, RotateCw } from "lucide-react";
import HeroCarousel from "../../components/Home/hero/HeroCarousel";
import HeroCarouselSkeleton from "../../skeletons/heroCarouselSkeleton/HeroCarouselSkeleton";
import AnimeSection from "../../components/Home/anime/AnimeSection";
import AnimeSectionSkeleton from "../../components/Home/anime/AnimeSectionSkeleton";
import ContinueWatching from "../../components/Home/ContinueWatching";
import useHomeFeed from "../../hooks/useHomeFeed";
import { mapToHeroAnime, mapToOngoingAnime, mapToCompleteAnime } from "../../mappers/AnimeMapper";
import "../../styles/home.css";

function HomeCollection({ id, title, to, feed: { items, loading, failed, retry } }) {
    if (loading) return <AnimeSectionSkeleton id={id} title={title} />;
    if (!failed) return <AnimeSection id={id} title={title} to={to} animeList={items} />;

    return (
        <section id={id} className="home-feed-fallback" aria-labelledby={`${id}-heading`}>
            <h2 id={`${id}-heading`}>{title}</h2>
            <div className="home-feed-notice">
                <p>Koleksi ini belum bisa dimuat.</p>
                <button type="button" className="home-soft-button" onClick={retry}>
                    <RotateCw size={15} aria-hidden="true" /> Coba lagi
                </button>
            </div>
        </section>
    );
}

function HomeHero({ featured, ongoing }) {
    const { items, loading, failed, retry } = featured;
    if (loading || (!items.length && ongoing.loading)) return <HeroCarouselSkeleton />;
    if (items.length) return <HeroCarousel animeList={items} />;

    const fallback = ongoing.items
        .filter(({ animeId, image }) => animeId && image)
        .slice(0, 3)
        .map((anime) => ({ ...anime, episode: null, episodeId: null, description: anime.synopsis }));

    if (fallback.length) return <HeroCarousel animeList={fallback} />;

    return (
        <section className="home-hero-fallback" aria-labelledby="home-fallback-heading">
            <div className="home-hero-fallback-inner">
                <h1 id="home-fallback-heading">Jelajahi anime di Rafsanime</h1>
                {failed && <p>Anime pilihan belum bisa dimuat.</p>}
                <div className="home-fallback-actions">
                    <a href="/daftar-anime" className="home-fallback-link">
                        Daftar anime A–Z <ArrowRight size={16} aria-hidden="true" />
                    </a>
                    {failed && (
                        <button type="button" className="home-fallback-retry" onClick={retry}>
                            <RotateCw size={15} aria-hidden="true" /> Coba lagi
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
}

export default function HomePage() {
    const featured = useHomeFeed("/hero-anime/home", mapToHeroAnime);
    const ongoing = useHomeFeed("/anime/home", mapToOngoingAnime);
    const complete = useHomeFeed("/anime-complete/home", mapToCompleteAnime);

    return (
        <div className="rafsanime-home">
            <HomeHero featured={featured} ongoing={ongoing} />
            <div className="home-shell">
                <ContinueWatching />
                <HomeCollection id="sedang-tayang" title="Episode terbaru" to="/catalog?tab=ongoing" feed={ongoing} />
                <HomeCollection id="sudah-tamat" title="Anime tamat" to="/catalog?tab=complete" feed={complete} />
            </div>
        </div>
    );
}
