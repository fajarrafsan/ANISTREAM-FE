import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, RotateCw, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import CatalogControlDeck from "../components/katalog/CatalogControlDeck";
import MovieCard from "../components/katalog/MovieCard";
import { getCatalogStatus } from "../components/katalog/catalogStatus";
import useAnimeCatalog from "../hooks/useAnimeKatalog";
import { api } from "../api/axios";
import { SkeletonCard, SkeletonIndexList } from "../skeletons/movieKatalog/CatalogSkeletons";
import "../styles/catalog-page.css";

const tabs = [
    { key: "popular", label: "Populer" },
    { key: "complete", label: "Tamat" },
    { key: "ongoing", label: "Tayang" },
    { key: "recent", label: "Episode baru" },
    { key: "movies", label: "Film" },
    { key: "all", label: "A–Z" },
];

const orderOptions = {
    complete: [
        { value: "latest", label: "Terbaru" },
        { value: "oldest", label: "Terlama" },
        { value: "title", label: "Judul A–Z" },
        { value: "rating", label: "Skor tertinggi" },
    ],
    ongoing: [
        { value: "latest", label: "Terbaru" },
        { value: "popular", label: "Terpopuler" },
        { value: "title", label: "Judul A–Z" },
    ],
};

const statusOptions = [
    { value: "Sedang tayang", label: "Tayang" },
    { value: "Tamat", label: "Tamat" },
];

function initialControls(tab) {
    return { tab, page: 1, order: orderOptions[tab]?.[0].value ?? "", genreId: "", selectedGenre: "", activeStatus: "", appliedStatus: "", searchQuery: "" };
}

function matchesQuery(anime, query) {
    if (!anime) return false;
    if (!query) return true;
    const genres = Array.isArray(anime.genres) ? anime.genres : [];
    return [anime.title, ...genres].some((value) => typeof value === "string" && value.toLocaleLowerCase("id-ID").includes(query));
}

function filterCatalog(data, query, status, isIndex) {
    if (!isIndex) {
        const items = data.filter((anime) => matchesQuery(anime, query) && (!status || getCatalogStatus(anime.status) === status));
        return { items, count: items.length };
    }

    const items = data
        .filter((group) => Array.isArray(group?.animeList))
        .map((group) => ({ ...group, animeList: group.animeList.filter((anime) => matchesQuery(anime, query)) }))
        .filter((group) => group.animeList.length > 0);
    return { items, count: items.reduce((total, group) => total + group.animeList.length, 0) };
}

function CatalogIndex({ groups }) {
    return (
        <div className="catalog-index">
            <nav className="catalog-index-letters" aria-label="Huruf pada indeks A–Z">
                {groups.map(({ startWith }, index) => (
                    <a key={`${startWith}-${index}`} href={`#catalog-letter-${index}`} aria-label={`Ke kelompok ${startWith}`}>
                        {startWith}
                    </a>
                ))}
            </nav>
            <div className="catalog-index-groups">
                {groups.map(({ startWith, animeList }, index) => (
                    <section className="catalog-index-group" id={`catalog-letter-${index}`} aria-labelledby={`catalog-letter-title-${index}`} key={`${startWith}-${index}`}>
                        <h3 id={`catalog-letter-title-${index}`}>{startWith}</h3>
                        <ul>
                            {animeList.map(({ animeId, title }, itemIndex) => (
                                <li key={`${animeId || title}-${itemIndex}`}>
                                    {animeId ? <Link to={`/anime/detail/${encodeURIComponent(animeId)}`}>{title}</Link> : <span>{title}</span>}
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </div>
    );
}

function CatalogPagination({ page, pagination, onChange }) {
    const totalPages = Number(pagination?.totalPages) || 0;
    if (totalPages < 2) return null;

    return (
        <nav className="catalog-pagination" aria-label="Paginasi katalog">
            <button type="button" disabled={page <= 1 || pagination.hasPrevPage === false} aria-label="Halaman sebelumnya" onClick={() => onChange(page - 1)}>
                <ChevronLeft size={19} aria-hidden="true" />
            </button>
            <div className="catalog-page-picker">
                <select aria-label="Halaman katalog" value={page} onChange={(event) => onChange(Number(event.target.value))}>
                    {Array.from({ length: totalPages }, (_, index) => (
                        <option key={index} value={index + 1}>Halaman {index + 1} dari {totalPages}</option>
                    ))}
                </select>
                <ChevronDown size={15} aria-hidden="true" />
            </div>
            <button type="button" disabled={page >= totalPages || pagination.hasNextPage === false} aria-label="Halaman berikutnya" onClick={() => onChange(page + 1)}>
                <ChevronRight size={19} aria-hidden="true" />
            </button>
        </nav>
    );
}

export default function MovieCatalogPage() {
    const [params, setParams] = useSearchParams();
    const activeCategory = tabs.find(({ key }) => key === params.get("tab")) ?? tabs[0];
    const activeTab = activeCategory.key;
    const [controls, setControls] = useState(() => initialControls(activeTab));
    const [viewMode, setViewMode] = useState("grid");
    const [genres, setGenres] = useState([]);
    const headingRef = useRef(null);
    const resultRef = useRef(null);

    const { page, order, genreId, selectedGenre, activeStatus, appliedStatus, searchQuery } = controls.tab === activeTab
        ? controls : initialControls(activeTab);
    const isRecent = activeTab === "recent";
    const isIndex = activeTab === "all";
    const { data, pagination, loading, error, retry } = useAnimeCatalog({ tab: activeTab, page, order, genreId });

    useEffect(() => {
        const controller = new AbortController();
        async function loadGenres() {
            try {
                const response = await api.get("/anime/genres", { signal: controller.signal });
                const list = response.data?.data;
                if (!controller.signal.aborted && Array.isArray(list)) {
                    setGenres(list.filter((entry) => entry?.genreId && entry.title));
                }
            } catch {
                // Other catalog controls remain available without the genre list.
            }
        }
        loadGenres();
        return () => controller.abort();
    }, []);

    const query = searchQuery.trim().toLocaleLowerCase("id-ID");
    const { items, count } = useMemo(() => filterCatalog(data, query, appliedStatus, isIndex), [data, query, appliedStatus, isIndex]);
    const hasFilter = Boolean(query || genreId || appliedStatus);
    const genreName = genres.find((genre) => genre.genreId === genreId)?.title;
    const resultLabel = loading ? "Memuat katalog…" : error ? "Katalog gagal dimuat" : `${count} judul${pagination ? " di halaman ini" : ""}`;

    function updateControls(next) {
        setControls((previous) => ({ ...(previous.tab === activeTab ? previous : initialControls(activeTab)), ...next }));
    }

    function changeTab(tab) {
        if (tab === activeTab) return;
        setControls(initialControls(tab));
        const next = new URLSearchParams(params);
        if (tab === "popular") next.delete("tab");
        else next.set("tab", tab);
        setParams(next);
    }

    function changePage(next) {
        if (next === page) return;
        updateControls({ page: next });
        headingRef.current?.focus({ preventScroll: true });
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        resultRef.current?.scrollIntoView({ block: "start", behavior: reduced ? "instant" : "smooth" });
    }

    function reset() {
        setControls(initialControls(activeTab));
    }

    const collectionClass = viewMode === "list" ? "catalog-list" : "catalog-grid";

    return (
        <div className="catalog-page">
            <div className="catalog-shell">
                <h1>Katalog anime</h1>
                <CatalogControlDeck
                    tabs={tabs}
                    activeTab={activeTab}
                    onTabChange={changeTab}
                    selectedGenre={selectedGenre}
                    setSelectedGenre={(id) => updateControls({ selectedGenre: id })}
                    activeStatus={activeStatus}
                    setActiveStatus={(status) => updateControls({ activeStatus: status })}
                    appliedStatus={appliedStatus}
                    genreId={genreId}
                    onApply={() => updateControls({ genreId: selectedGenre, appliedStatus: activeStatus, page: 1 })}
                    onReset={reset}
                    genreOptions={genres}
                    statusOptions={statusOptions}
                    order={order}
                    onOrderChange={(value) => updateControls({ order: value, page: 1 })}
                    orderOptions={genreId ? [] : orderOptions[activeTab]}
                    showFilters={!isRecent && !isIndex}
                    searchQuery={searchQuery}
                    onSearchChange={(value) => updateControls({ searchQuery: value })}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                    showView={!isIndex}
                    resultLabel={resultLabel}
                />
                <section className="catalog-results" ref={resultRef} aria-busy={loading} aria-labelledby="catalog-results-title">
                    <h2 id="catalog-results-title" className="sr-only" ref={headingRef} tabIndex={-1}>
                        {genreName ? `Genre ${genreName}` : activeCategory.label}
                    </h2>
                    {(genreName || appliedStatus) && (
                        <div className="catalog-applied">
                            {genreName && (
                                <button type="button" aria-label={`Hapus filter ${genreName}`} onClick={() => updateControls({ genreId: "", selectedGenre: "", page: 1 })}>
                                    {genreName}<X size={15} aria-hidden="true" />
                                </button>
                            )}
                            {appliedStatus && (
                                <button type="button" aria-label={`Hapus filter ${appliedStatus}`} onClick={() => updateControls({ appliedStatus: "", activeStatus: "", page: 1 })}>
                                    {appliedStatus}<X size={15} aria-hidden="true" />
                                </button>
                            )}
                        </div>
                    )}
                    {loading ? isIndex ? <SkeletonIndexList /> : (
                        <div className={collectionClass} aria-hidden="true">
                            {Array.from({ length: viewMode === "list" ? 6 : 12 }, (_, index) => <SkeletonCard viewMode={viewMode} key={index} />)}
                        </div>
                    ) : error ? (
                        <div className="catalog-message">
                            <p role="alert">{error}</p>
                            <button type="button" onClick={retry}><RotateCw size={16} aria-hidden="true" /> Coba lagi</button>
                        </div>
                    ) : !count ? (
                        <div className="catalog-message">
                            <p>{hasFilter ? "Tidak ada judul yang cocok." : "Belum ada judul di kategori ini."}</p>
                            {hasFilter && <button type="button" onClick={reset}>Bersihkan filter</button>}
                        </div>
                    ) : isIndex ? <CatalogIndex groups={items} /> : (
                        <div className={collectionClass}>
                            {items.map((anime, index) => (
                                <MovieCard
                                    key={`${anime.animeId || anime.title}-${index}`}
                                    anime={anime}
                                    variant={isRecent ? "recent" : "default"}
                                    viewMode={viewMode}
                                />
                            ))}
                        </div>
                    )}
                    {!loading && !error && <CatalogPagination page={page} pagination={pagination} onChange={changePage} />}
                </section>
            </div>
        </div>
    );
}
