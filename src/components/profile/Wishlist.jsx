import { useState } from "react";
import { Bookmark, X } from "lucide-react";
import { Link } from "react-router-dom";
import {
    ProfileCollectionSearch, ProfileEmpty, ProfileImage, ProfilePagination, ProfilePanel,
} from "./ProfilePanel";

const PER_PAGE = 12;
const PREVIEW_LIMIT = 3;

export default function Wishlist({ wishlist, loading, onRemove, isRemoving, compact = false, onViewAll }) {
    const [query, setQuery] = useState("");
    const [requestedPage, setRequestedPage] = useState(1);
    const term = query.trim().toLocaleLowerCase("id-ID");
    const filtered = term
        ? wishlist.filter(({ title }) => typeof title === "string" && title.toLocaleLowerCase("id-ID").includes(term))
        : wishlist;
    const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    const page = Math.min(requestedPage, totalPages);
    const start = (page - 1) * PER_PAGE;
    const visibleItems = compact ? filtered.slice(0, PREVIEW_LIMIT) : filtered.slice(start, start + PER_PAGE);
    const layout = compact ? "profile-wishlist-grid" : "profile-wishlist-grid profile-wishlist-full";

    function changeQuery(value) {
        setRequestedPage(1);
        setQuery(value);
    }

    return (
        <ProfilePanel
            id="profile-wishlist-title"
            title="Wishlist"
            loading={loading}
            onViewAll={wishlist.length > 0 && !loading ? onViewAll : undefined}
        >
            {!compact && wishlist.length > 0 && (
                <ProfileCollectionSearch
                    label="Cari di wishlist"
                    placeholder="Cari judul anime"
                    value={query}
                    onChange={changeQuery}
                    count={`${filtered.length} judul`}
                />
            )}
            {loading ? (
                <ul className={layout} aria-hidden="true">
                    {Array.from({ length: PREVIEW_LIMIT }, (_, index) => (
                        <li key={index} className="profile-wishlist-card">
                            <div className="profile-wishlist-poster profile-shimmer" />
                            <div className="profile-shimmer mt-2 h-3 w-3/4 rounded" />
                        </li>
                    ))}
                </ul>
            ) : wishlist.length === 0 ? (
                <ProfileEmpty icon={Bookmark} title="Wishlist masih kosong">
                    <Link to="/catalog" className="profile-inline-link">Cari anime untuk disimpan</Link>
                </ProfileEmpty>
            ) : visibleItems.length === 0 ? (
                <ProfileEmpty icon={Bookmark} title="Judul yang cocok tidak ditemukan">
                    <button type="button" className="profile-inline-link" onClick={() => changeQuery("")}>Hapus pencarian</button>
                </ProfileEmpty>
            ) : (
                <>
                    <ul className={layout}>
                        {visibleItems.map((item, index) => {
                            const id = item.animeId || item.id;
                            const title = item.title || "Judul tidak tersedia";
                            const content = (
                                <>
                                    <div className="profile-wishlist-poster" aria-hidden="true">
                                        <ProfileImage src={item.poster || item.image} />
                                    </div>
                                    <h3 title={title}>{title}</h3>
                                </>
                            );

                            return (
                                <li className="profile-wishlist-card" key={id ?? `${title}-${index}`}>
                                    {id ? (
                                        <>
                                            <Link to={`/anime/detail/${encodeURIComponent(id)}`} className="profile-wishlist-link">{content}</Link>
                                            <button
                                                type="button"
                                                className="profile-remove-save"
                                                aria-label={`Hapus ${title} dari wishlist`}
                                                disabled={isRemoving(id)}
                                                onClick={() => onRemove(id)}
                                            >
                                                <X size={16} aria-hidden="true" />
                                            </button>
                                        </>
                                    ) : <div className="profile-wishlist-link">{content}</div>}
                                </li>
                            );
                        })}
                    </ul>
                    {!compact && <ProfilePagination page={page} total={totalPages} onChange={setRequestedPage} label="wishlist" />}
                </>
            )}
        </ProfilePanel>
    );
}
