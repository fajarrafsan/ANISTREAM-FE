export default function AnimeDetailSkeleton() {
    return (
        <div className="detail-loading" role="status" aria-label="Memuat detail anime" aria-busy="true">
            <div className="detail-hero" aria-hidden="true">
                <div className="detail-shell detail-hero-inner">
                    <div className="detail-cover detail-placeholder" />
                    <div className="detail-copy detail-loading-title">
                        <div className="detail-placeholder" />
                        <div className="detail-placeholder" />
                    </div>
                    <div className="detail-actions">
                        <div className="detail-placeholder" />
                        <div className="detail-placeholder" />
                    </div>
                </div>
            </div>
            <div className="detail-shell detail-content detail-loading-list" aria-hidden="true">
                <div className="detail-placeholder" />
                <div className="detail-loading-episodes">
                    {Array.from({ length: 6 }, (_, index) => <div className="detail-placeholder" key={index} />)}
                </div>
            </div>
        </div>
    );
}
