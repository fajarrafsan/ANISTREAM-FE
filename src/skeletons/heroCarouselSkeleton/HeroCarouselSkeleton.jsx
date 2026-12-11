import "../../components/Home/hero/home-hero.css";

export default function HeroCarouselSkeleton() {
    return (
        <div className="home-hero home-hero-skeleton" role="status" aria-label="Memuat anime unggulan">
            <div className="home-hero-inner" aria-hidden="true">
                <div className="home-hero-copy">
                    <div className="home-hero-shimmer home-hero-shimmer-title" />
                    <div className="home-hero-shimmer home-hero-shimmer-meta" />
                    <div className="home-hero-shimmer home-hero-shimmer-text" />
                    <div className="home-hero-actions">
                        <div className="home-hero-shimmer home-hero-shimmer-action" />
                        <div className="home-hero-shimmer home-hero-shimmer-detail" />
                        <div className="home-hero-shimmer home-hero-shimmer-bookmark" />
                    </div>
                </div>
                <div className="home-hero-shimmer-navigation" />
            </div>
        </div>
    );
}
