import { useId } from "react";
import "./HomeCollections.css";

export default function AnimeSectionSkeleton({ id, title, subtitle }) {
    const headingId = useId();

    return (
        <section id={id} className="home-collection" aria-labelledby={headingId} aria-busy="true">
            <div className="home-collection-heading">
                <div>
                    <h2 id={headingId}>{title}</h2>
                    {subtitle && <p>{subtitle}</p>}
                </div>
            </div>
            <span className="sr-only" role="status">Memuat koleksi anime…</span>
            <div className="home-collection-grid home-collection-skeleton" aria-hidden="true">
                {Array.from({ length: 6 }, (_, index) => (
                    <div className="home-anime-card" key={index}>
                        <div className="home-anime-poster home-collection-placeholder" />
                        <div className="home-anime-skeleton-title">
                            <div className="home-collection-placeholder" />
                            <div className="home-collection-placeholder" />
                        </div>
                        <div className="home-anime-card-meta">
                            <div className="home-anime-skeleton-meta home-collection-placeholder" />
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
