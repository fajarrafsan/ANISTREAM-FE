import { useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { LocateFixed, Search, X } from "lucide-react";
import { useParams } from "react-router-dom";
import { getDetailEpisodeNumber } from "../../../utils/animeDetailUtils";
import { cleanEpisodeTitle, normalizeEpisodeId } from "../../../utils/relatedUtils";
import EpisodeCard from "./EpisodeCard";
import "./watch-episodes.css";

const EMPTY = [];

function collectEpisodes(episodes, currentId) {
    const records = new Map();
    const currentSeries = currentId.replace(/-episode-.*$/, "");

    episodes.forEach((episode, index) => {
        if (!episode) return;

        const resolvedId = episode.episodeId || episode.slug || episode.href?.match(/(?:^|\/)episode\/([^/?#]+)/i)?.[1];
        const id = typeof resolvedId === "string" ? resolvedId.trim() : "";
        const key = normalizeEpisodeId(id);
        const originalTitle = String(episode.title ?? "").trim() || "Episode";
        const sameSeries = key && key.replace(/-episode-.*$/, "") === currentSeries;
        const shortTitle = cleanEpisodeTitle(originalTitle);

        records.set(key || index, {
            key: key || index,
            id,
            isCurrent: Boolean(key && key === currentId),
            title: sameSeries ? shortTitle : originalTitle,
            originalTitle,
            number: getDetailEpisodeNumber(shortTitle, id),
            poster: episode.poster,
            releaseDate: episode.releaseDate,
            duration: episode.duration,
        });
    });

    return [...records.values()];
}

export default function RelatedEpisodes({ episodes = EMPTY, currentEpisodeId }) {
    const { episodeId } = useParams();
    const currentId = normalizeEpisodeId(currentEpisodeId || episodeId || "");
    const headingId = useId();
    const railId = useId();
    const searchRef = useRef(null);
    const listRef = useRef(null);
    const jumpPending = useRef(false);
    const [search, setSearch] = useState({ currentId, value: "" });
    const searchQuery = search.currentId === currentId ? search.value : "";
    const query = searchQuery.trim().toLocaleLowerCase("id-ID");

    const records = useMemo(
        () => collectEpisodes(Array.isArray(episodes) ? episodes : EMPTY, currentId),
        [episodes, currentId],
    );
    const hasCurrent = records.some(({ isCurrent }) => isCurrent);
    const numericQuery = /^\d+(?:[.,]\d+)?$/.test(query) ? Number(query.replace(",", ".")) : null;
    const filtered = !query ? records : records.filter(({ title, originalTitle, number }) =>
        numericQuery === null
            ? title.toLocaleLowerCase("id-ID").includes(query) || originalTitle.toLocaleLowerCase("id-ID").includes(query)
            : number === numericQuery
    );

    const scrollToCurrent = useCallback((animate = false) => {
        const list = listRef.current;
        const item = list?.querySelector('[aria-current="page"]');
        if (!item) return;

        const outer = list.getBoundingClientRect();
        const inner = item.getBoundingClientRect();
        if (inner.top >= outer.top && inner.bottom <= outer.bottom) return;
        const top = list.scrollTop + inner.top - outer.top - (list.clientHeight - inner.height) / 2;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        list.scrollTo({ top, behavior: animate && !reduced ? "smooth" : "instant" });
    }, []);

    useLayoutEffect(() => {
        if (query || !hasCurrent) return;
        scrollToCurrent(jumpPending.current);
        jumpPending.current = false;
    }, [currentId, hasCurrent, query, records, scrollToCurrent]);

    function changeSearch(value) {
        setSearch({ currentId, value });
    }

    function jumpToCurrent() {
        if (query) {
            jumpPending.current = true;
            changeSearch("");
        } else {
            scrollToCurrent(true);
        }
    }

    function watch(event) {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        changeSearch("");
        window.scrollTo({ top: 0, behavior: "instant" });
    }

    return (
        <section id="watch-episodes" className="watch-episodes" aria-labelledby={headingId}>
            <div className="watch-episodes-head">
                <div>
                    <h2 id={headingId}>Daftar episode</h2>
                    {records.length > 0 && <p>{records.length} episode</p>}
                </div>
                {hasCurrent && (
                    <button type="button" className="watch-episode-jump" onClick={jumpToCurrent} aria-controls={railId}>
                        <LocateFixed size={16} aria-hidden="true" />
                        Episode aktif
                    </button>
                )}
            </div>

            {records.length > 0 ? (
                <>
                    <div className="watch-episode-search">
                        <Search size={17} aria-hidden="true" />
                        <input
                            ref={searchRef}
                            type="search"
                            aria-label="Cari episode"
                            aria-controls={railId}
                            placeholder="Cari episode"
                            value={searchQuery}
                            onChange={(event) => changeSearch(event.target.value)}
                        />
                        {searchQuery && (
                            <button type="button" aria-label="Hapus pencarian episode" onClick={() => {
                                changeSearch("");
                                searchRef.current?.focus();
                            }}>
                                <X size={17} aria-hidden="true" />
                            </button>
                        )}
                    </div>
                    {filtered.length > 0 ? (
                        <ul ref={listRef} id={railId} className="watch-episode-list" aria-labelledby={headingId} tabIndex={0}>
                            {filtered.map((record) => <EpisodeCard key={record.key} episode={record} onWatch={watch} />)}
                        </ul>
                    ) : (
                        <p id={railId} className="watch-episode-empty" role="status">Episode tidak ditemukan.</p>
                    )}
                </>
            ) : (
                <p className="watch-episode-empty">Belum ada episode untuk ditampilkan.</p>
            )}
        </section>
    );
}
