import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Grid2X2, List, RotateCw } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useBatchList } from "../hooks/useBatch";
import BatchCard from "../components/batch/BatchCard";
import BatchPageHeader from "../components/batch/BatchPageHeader";
import BatchListSkeleton from "../skeletons/batch/BatchListSkeleton";

function BatchPagination({ page, pagination, onChange }) {
    const total = Number(pagination.totalPages);
    const knownTotal = Number.isSafeInteger(total) && total > 1;
    const prev = pagination.prevPage ?? page - 1;
    const next = pagination.nextPage ?? page + 1;

    if (!knownTotal && !pagination.hasPrevPage && !pagination.hasNextPage) return null;

    return (
        <nav className="batch-library-pagination" aria-label="Navigasi halaman batch">
            <button type="button" aria-label="Halaman sebelumnya" disabled={!pagination.hasPrevPage} onClick={() => onChange(prev)}>
                <ChevronLeft size={19} aria-hidden="true" />
            </button>
            {knownTotal ? (
                <label className="batch-library-page-select">
                    <span className="sr-only">Halaman batch</span>
                    <select value={page} onChange={(event) => onChange(Number(event.target.value))}>
                        {Array.from({ length: total }, (_, index) => (
                            <option key={index} value={index + 1}>Halaman {index + 1} dari {total}</option>
                        ))}
                    </select>
                    <ChevronDown size={15} aria-hidden="true" />
                </label>
            ) : <span>Halaman {pagination.currentPage ?? page}</span>}
            <button type="button" aria-label="Halaman berikutnya" disabled={!pagination.hasNextPage} onClick={() => onChange(next)}>
                <ChevronRight size={19} aria-hidden="true" />
            </button>
        </nav>
    );
}

export default function BatchPage() {
    const [params, setParams] = useSearchParams();
    const requestedPage = Number(params.get("page"));
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const [view, setView] = useState("grid");
    const collectionTitle = useRef(null);
    const collection = useRef(null);
    const { items, pagination, loading, error, refetch } = useBatchList(page);
    const resultLabel = loading ? "Memuat batch…" : error ? "Daftar gagal dimuat" : `${items.length} judul di halaman ini`;

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, []);

    function changePage(nextPage) {
        if (nextPage === page) return;
        const next = new URLSearchParams(params);
        if (nextPage === 1) next.delete("page");
        else next.set("page", String(nextPage));
        setParams(next);
        collectionTitle.current?.focus({ preventScroll: true });
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        collection.current?.scrollIntoView({ block: "start", behavior: reducedMotion ? "instant" : "smooth" });
    }

    return (
        <div className="batch-library">
            <div className="batch-library-shell">
                <BatchPageHeader />
                <section className="batch-library-collection" aria-labelledby="batch-collection-title" ref={collection}>
                    <h2 id="batch-collection-title" className="sr-only" tabIndex={-1} ref={collectionTitle}>Daftar batch</h2>
                    <div className="batch-library-toolbar">
                        <p className="batch-library-count" role="status">{resultLabel}</p>
                        <div className="batch-library-view" role="group" aria-label="Tampilan koleksi">
                            <button type="button" aria-label="Tampilan grid" aria-pressed={view === "grid"} title="Tampilan grid" onClick={() => setView("grid")}>
                                <Grid2X2 size={17} strokeWidth={1.8} aria-hidden="true" />
                            </button>
                            <button type="button" aria-label="Tampilan daftar" aria-pressed={view === "list"} title="Tampilan daftar" onClick={() => setView("list")}>
                                <List size={18} strokeWidth={1.8} aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                    <div aria-busy={loading}>
                        {loading ? (
                            <BatchListSkeleton view={view} />
                        ) : error ? (
                            <div className="batch-library-message">
                                <p role="alert">{error}</p>
                                <button type="button" onClick={refetch}><RotateCw size={16} aria-hidden="true" /> Coba lagi</button>
                            </div>
                        ) : items.length === 0 ? (
                            <div className="batch-library-message">
                                <p>Belum ada batch di halaman ini.</p>
                                {page > 1 && <button type="button" onClick={() => changePage(1)}>Ke halaman pertama</button>}
                            </div>
                        ) : (
                            <ul className="batch-library-items" data-view={view}>
                                {items.map((batch, index) => (
                                    <li key={batch.batchId}><BatchCard batch={batch} eager={index < 2} /></li>
                                ))}
                            </ul>
                        )}
                    </div>
                    {pagination && <BatchPagination page={page} pagination={pagination} onChange={changePage} />}
                </section>
            </div>
        </div>
    );
}
