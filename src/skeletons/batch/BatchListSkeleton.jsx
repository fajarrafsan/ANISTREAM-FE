import BatchPageHeader from "../../components/batch/BatchPageHeader";

export default function BatchListSkeleton({ view = "grid" }) {
    return (
        <div className="batch-library-items batch-library-skeleton" data-view={view} aria-hidden="true">
            {Array.from({ length: view === "list" ? 6 : 12 }, (_, index) => (
                <div className="batch-entry" key={index}>
                    <div className="batch-entry-art" />
                    <div className="batch-entry-copy">
                        <span />
                        <span />
                    </div>
                </div>
            ))}
        </div>
    );
}

export function BatchPageSkeleton() {
    return (
        <div className="batch-library">
            <div className="batch-library-shell">
                <BatchPageHeader />
                <div role="status" aria-busy="true">
                    <div className="batch-library-toolbar">
                        <p className="batch-library-count">Memuat batch…</p>
                        <div className="batch-library-view-placeholder" aria-hidden="true" />
                    </div>
                    <BatchListSkeleton />
                </div>
            </div>
        </div>
    );
}
