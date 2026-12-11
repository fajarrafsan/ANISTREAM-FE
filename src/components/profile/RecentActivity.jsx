import { useState } from "react";
import { Activity, Bookmark, ChevronRight, Play } from "lucide-react";
import { Link } from "react-router-dom";
import RecentActivitySkeleton from "../../skeletons/profil/RecentActivitySkeleton";
import { ProfileEmpty, ProfilePagination, ProfilePanel, ProfileTime } from "./ProfilePanel";

const PER_PAGE = 6;
const PREVIEW_LIMIT = 4;

export default function RecentActivity({ recentWatched, recentWishlist, loading, compact = false, onViewAll }) {
    const [requestedPage, setRequestedPage] = useState(1);
    const activities = [
        ...recentWatched.map((item) => ({
            id: `watch-${item.id ?? item.episodeId ?? item.title}`,
            title: item.title, timestamp: item.watchedAt, icon: Play,
            detail: item.episodeTitle || "Menonton episode",
            path: item.episodeId ? `/episode/${encodeURIComponent(item.episodeId)}` : null,
        })),
        ...recentWishlist.map((item) => ({
            id: `save-${item.id ?? item.animeId ?? item.title}`,
            title: item.title, timestamp: item.createdAt, icon: Bookmark,
            detail: "Disimpan ke wishlist",
            path: item.animeId ? `/anime/detail/${encodeURIComponent(item.animeId)}` : null,
        })),
    ].sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));

    const totalPages = Math.max(1, Math.ceil(activities.length / PER_PAGE));
    const page = Math.min(requestedPage, totalPages);
    const start = (page - 1) * PER_PAGE;
    const visible = compact ? activities.slice(0, PREVIEW_LIMIT) : activities.slice(start, start + PER_PAGE);

    return (
        <ProfilePanel
            id="profile-activity-title"
            title={compact ? "Aktivitas terbaru" : "Aktivitas"}
            loading={loading}
            onViewAll={activities.length > PREVIEW_LIMIT && !loading ? onViewAll : undefined}
        >
            {loading ? <RecentActivitySkeleton /> : activities.length === 0 ? (
                <ProfileEmpty icon={Activity} title="Belum ada aktivitas">
                    Riwayat tontonan dan anime yang disimpan akan muncul di sini.
                </ProfileEmpty>
            ) : (
                <>
                    <ul className="profile-activity-list">
                        {visible.map((item) => {
                            const Icon = item.icon;
                            const body = (
                                <>
                                    <span className="profile-icon-tile"><Icon size={16} aria-hidden="true" /></span>
                                    <span className="profile-activity-copy">
                                        <strong title={item.title}>{item.title || "Judul tidak tersedia"}</strong>
                                        <span>{item.detail}</span>
                                    </span>
                                    <ProfileTime timestamp={item.timestamp} className="profile-activity-time" />
                                    {item.path && <ChevronRight size={15} className="profile-activity-arrow" aria-hidden="true" />}
                                </>
                            );
                            return (
                                <li key={item.id}>
                                    {item.path ? <Link to={item.path} className="profile-activity-row">{body}</Link> : <div className="profile-activity-row">{body}</div>}
                                </li>
                            );
                        })}
                    </ul>
                    {!compact && <ProfilePagination page={page} total={totalPages} onChange={setRequestedPage} label="aktivitas" />}
                </>
            )}
        </ProfilePanel>
    );
}
