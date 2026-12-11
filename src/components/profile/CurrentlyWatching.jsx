import { useState } from "react";
import { ChevronRight, Clapperboard, Play } from "lucide-react";
import { Link } from "react-router-dom";
import CurrentlyWatchingSkeleton from "../../skeletons/profil/CurrentlyWatchingSkeleton";
import {
    ProfileCollectionSearch, ProfileEmpty, ProfileImage, ProfilePagination, ProfilePanel, ProfileTime,
} from "./ProfilePanel";

const PER_PAGE = 12;
const PREVIEW_LIMIT = 3;

export default function CurrentlyWatching({
    shows, loading, compact = false, continueShows = [], continueLoading = false, onViewAll,
}) {
    const [query, setQuery] = useState("");
    const [requestedPage, setRequestedPage] = useState(1);
    const resuming = compact && continueShows.length > 0;
    const source = resuming ? continueShows : shows;
    const pending = compact ? continueLoading || (!resuming && loading) : loading;
    const title = compact ? resuming || pending ? "Lanjut menonton" : "Tontonan terakhir" : "Riwayat tontonan";
    const term = query.trim().toLocaleLowerCase("id-ID");
    const filtered = term
        ? source.filter(({ title, episodeTitle }) => [title, episodeTitle].some((value) => (
            typeof value === "string" && value.toLocaleLowerCase("id-ID").includes(term)
        )))
        : source;
    const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    const page = Math.min(requestedPage, totalPages);
    const start = (page - 1) * PER_PAGE;
    const visibleShows = compact ? filtered.slice(0, PREVIEW_LIMIT) : filtered.slice(start, start + PER_PAGE);
    const layout = compact ? "profile-watch-preview" : "profile-watch-grid";

    function changeQuery(value) {
        setRequestedPage(1);
        setQuery(value);
    }

    return (
        <ProfilePanel
            id="profile-watching-title"
            title={title}
            loading={pending}
            onViewAll={shows.length > 0 && !pending ? onViewAll : undefined}
            viewAllLabel="Lihat semua riwayat tontonan"
        >
            {!compact && shows.length > 0 && (
                <ProfileCollectionSearch
                    label="Cari riwayat tontonan"
                    placeholder="Cari judul atau episode"
                    value={query}
                    onChange={changeQuery}
                    count={`${filtered.length} episode`}
                />
            )}
            {pending ? <CurrentlyWatchingSkeleton compact={compact} /> : visibleShows.length ? (
                <>
                    <ul className={layout}>
                        {visibleShows.map((show, index) => (
                            <WatchCard
                                key={show.id ?? show.episodeId ?? `${show.title}-${index}`}
                                show={show}
                                variant={compact ? index === 0 ? "feature" : "quick" : "grid"}
                                resuming={resuming}
                            />
                        ))}
                    </ul>
                    {!compact && <ProfilePagination page={page} total={totalPages} onChange={setRequestedPage} label="riwayat tontonan" />}
                </>
            ) : term ? (
                <ProfileEmpty icon={Clapperboard} title="Episode yang cocok tidak ditemukan">
                    <button type="button" className="profile-inline-link" onClick={() => changeQuery("")}>Hapus pencarian</button>
                </ProfileEmpty>
            ) : (
                <ProfileEmpty icon={Clapperboard} title="Belum ada tontonan">
                    <Link to="/catalog" className="profile-inline-link">Jelajahi katalog anime</Link>
                </ProfileEmpty>
            )}
        </ProfilePanel>
    );
}

function WatchCard({ show, variant, resuming }) {
    const { episodeId, episodeTitle, poster, progressSeconds, durationSeconds } = show;
    const title = show.title || "Judul tidak tersedia";
    const hasProgress = Number.isFinite(progressSeconds) && Number.isFinite(durationSeconds) && durationSeconds > 0;
    const fraction = hasProgress ? Math.max(0, Math.min(1, progressSeconds / durationSeconds)) : null;
    const complete = fraction !== null && fraction >= 0.95;
    const progress = fraction !== null ? Math.floor(fraction * 100) : null;
    const kind = variant === "grid" ? "" : ` profile-watch-${variant}`;
    const content = (
        <>
            <div className="profile-watch-cover" aria-hidden="true">
                <ProfileImage src={poster} />
                {episodeId && variant === "grid" && (
                    <span className="profile-watch-play"><Play size={15} fill="currentColor" aria-hidden="true" /></span>
                )}
            </div>
            <div className="profile-watch-body">
                <h3 title={title}>{title}</h3>
                {episodeTitle && <p className="profile-episode-title" title={episodeTitle}>{episodeTitle}</p>}
                {(show.watchedAt || hasProgress) && (
                    <div className="profile-watch-meta">
                        <ProfileTime timestamp={show.watchedAt} />
                        {hasProgress && <span>{complete ? "Tuntas" : `${progress}%`}</span>}
                    </div>
                )}
                {hasProgress && !complete && (
                    <progress className="profile-watch-progress" value={progress} max={100} aria-label={`Progres ${title}`} />
                )}
                {episodeId && variant === "feature" && (
                    <span className="profile-watch-action">
                        <Play size={14} fill="currentColor" aria-hidden="true" />
                        {resuming ? "Lanjutkan" : "Buka episode"}
                    </span>
                )}
            </div>
            {episodeId && variant === "quick" && (
                <ChevronRight className="profile-watch-arrow" size={17} aria-hidden="true" />
            )}
        </>
    );

    return (
        <li className={`profile-watch-card${kind}`}>
            {episodeId ? (
                <Link to={`/episode/${encodeURIComponent(episodeId)}`} className="profile-watch-link">{content}</Link>
            ) : <div className="profile-watch-link">{content}</div>}
        </li>
    );
}
