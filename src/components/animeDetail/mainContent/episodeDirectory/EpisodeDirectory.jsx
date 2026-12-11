import { useId, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../context/AuthContext";
import { useAuthModalActions } from "../../../../context/AuthModalContext";
import { getDetailEpisodeNumber, getDetailEpisodeSlug } from "../../../../utils/animeDetailUtils";
import EpisodeCard from "./EpisodeCard";
import RangeFilter from "./RangeFilter";
import "./episode-directory.css";

const RANGE_SIZE = 50;
const PAGE_SIZE = 6;
const EMPTY = [];

function prepareEpisodes(episodes) {
    const unique = new Map();

    episodes.forEach((episode, index) => {
        if (!episode) return;
        const slug = getDetailEpisodeSlug(episode);
        const title = String(episode.title ?? "").trim() || "Episode";
        const key = slug || index;

        unique.set(key, { key, title, slug, number: getDetailEpisodeNumber(title, slug) });
    });

    return Array.from(unique.values()).sort((a, b) => (a.number ?? -1) - (b.number ?? -1));
}

function buildRanges(episodes) {
    const ranges = [];

    for (let start = 0; start < episodes.length; start += RANGE_SIZE) {
        const items = episodes.slice(start, start + RANGE_SIZE);
        const first = items[0].number;
        const last = items.at(-1).number;
        const label = first == null || last == null
            ? "Urutan " + (start + 1) + "–" + (start + items.length)
            : "Episode " + (first === last ? first : first + "–" + last);

        ranges.push({ start, label, items });
    }

    return ranges;
}

export default function EpisodeDirectory({ episodes = EMPTY }) {
    const navigate = useNavigate();
    const { isLoggedIn, isLoading } = useAuth();
    const { openModal } = useAuthModalActions();
    const headingId = useId();
    const listId = useId();
    const [sortOrder, setSortOrder] = useState("desc");
    const [rangeStart, setRangeStart] = useState(null);
    const [page, setPage] = useState(1);
    const latestFirst = sortOrder === "desc";

    const prepared = useMemo(() => prepareEpisodes(Array.isArray(episodes) ? episodes : EMPTY), [episodes]);
    const ranges = useMemo(() => buildRanges(prepared), [prepared]);
    const rangeOptions = latestFirst ? [...ranges].reverse() : ranges;
    const selected = rangeOptions.find((range) => range.start === rangeStart) ?? rangeOptions[0];
    const rangeItems = selected?.items ?? EMPTY;
    const orderedItems = latestFirst ? [...rangeItems].reverse() : rangeItems;
    const totalPages = Math.max(1, Math.ceil(orderedItems.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const pageOffset = (currentPage - 1) * PAGE_SIZE;
    const visible = orderedItems.slice(pageOffset, pageOffset + PAGE_SIZE);

    function changeSort() {
        setSortOrder(latestFirst ? "asc" : "desc");
        setRangeStart(null);
        setPage(1);
    }

    function changeRange(selectedStart) {
        setRangeStart(selectedStart);
        setPage(1);
    }

    function watch(event, path) {
        if (isLoggedIn || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

        event.preventDefault();
        if (!isLoading) openModal({ mode: "login", redirectAction: () => navigate(path) });
    }

    return (
        <section id="episode" className="detail-episodes" aria-labelledby={headingId}>
            <header className="detail-episode-header">
                <div>
                    <h2 id={headingId}>Episode</h2>
                    {prepared.length > 0 && <p>{prepared.length} episode</p>}
                </div>

                {prepared.length > 1 && (
                    <div className="detail-episode-tools">
                        <button
                            type="button"
                            onClick={changeSort}
                            className="detail-episode-control"
                            aria-label={latestFirst ? "Terbaru, pilih urutan terlama" : "Terlama, pilih urutan terbaru"}
                        >
                            {latestFirst ? <ArrowDown size={16} aria-hidden="true" /> : <ArrowUp size={16} aria-hidden="true" />}
                            {latestFirst ? "Terbaru" : "Terlama"}
                        </button>

                        {rangeOptions.length > 1 && (
                            <RangeFilter options={rangeOptions} selected={selected.start} onChange={changeRange} />
                        )}
                    </div>
                )}
            </header>

            {visible.length > 0 ? (
                <ul id={listId} className="detail-episode-grid" aria-label="Daftar episode">
                    {visible.map((episode) => <EpisodeCard key={episode.key} episode={episode} onWatch={watch} />)}
                </ul>
            ) : (
                <p className="detail-episode-empty">Belum ada episode tersedia.</p>
            )}

            {totalPages > 1 && (
                <nav className="detail-episode-pagination" aria-label="Halaman daftar episode">
                    <button
                        type="button"
                        className="detail-episode-control"
                        aria-label="Halaman sebelumnya"
                        aria-controls={listId}
                        aria-disabled={currentPage === 1}
                        onClick={() => setPage(Math.max(1, currentPage - 1))}
                    >
                        <ChevronLeft size={18} aria-hidden="true" />
                    </button>

                    <label className="detail-episode-select">
                        <span className="sr-only">Pilih halaman episode</span>
                        <select value={currentPage} onChange={(event) => setPage(Number(event.target.value))} aria-controls={listId}>
                            {Array.from({ length: totalPages }, (_, index) => (
                                <option key={index + 1} value={index + 1}>Halaman {index + 1} dari {totalPages}</option>
                            ))}
                        </select>
                        <ChevronDown size={16} aria-hidden="true" />
                    </label>

                    <button
                        type="button"
                        className="detail-episode-control"
                        aria-label="Halaman berikutnya"
                        aria-controls={listId}
                        aria-disabled={currentPage === totalPages}
                        onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                    >
                        <ChevronRight size={18} aria-hidden="true" />
                    </button>
                </nav>
            )}
        </section>
    );
}
