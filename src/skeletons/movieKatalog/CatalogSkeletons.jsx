import "../../components/katalog/catalog-cards.css";

export function SkeletonCard({ viewMode = "grid" }) {
    return (
        <div className="catalog-card catalog-card-skeleton" data-view={viewMode} aria-hidden="true">
            <div className="catalog-card-entry">
                <div className="catalog-card-art" />
                <div className="catalog-card-copy">
                    <span className="catalog-placeholder" />
                    <span className="catalog-placeholder" />
                    <span className="catalog-placeholder" />
                </div>
            </div>
        </div>
    );
}

export function SkeletonIndexList() {
    return (
        <div className="catalog-index catalog-index-skeleton" aria-hidden="true">
            <div className="catalog-index-letters">
                {Array.from({ length: 10 }, (_, index) => <span className="catalog-placeholder" key={index} />)}
            </div>
            <div className="catalog-index-groups">
                {Array.from({ length: 2 }, (_, group) => (
                    <div className="catalog-index-group" key={group}>
                        <span className="catalog-placeholder catalog-index-skeleton-heading" />
                        <ul>
                            {Array.from({ length: 6 }, (_, index) => <li key={index}><span className="catalog-placeholder" /></li>)}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    );
}
