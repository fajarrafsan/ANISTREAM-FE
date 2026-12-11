import { Bookmark, Check, Info, Loader2, Play } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { useAuthModalActions } from "../../../context/AuthModalContext";
import { useWishlist } from "../../../context/WishlistContext";
import { stripHtml } from "../../../utils/htmlParser";
import { getEpisodeNumber } from "../../../utils/relatedUtils";

export default function HeroContent({ current }) {
    const navigate = useNavigate();
    const { isLoggedIn, isLoading: authLoading } = useAuth();
    const { openModal } = useAuthModalActions();
    const { toggleWishlist, isWishlisted, isLoading } = useWishlist();

    const { animeId, title, image, episode, episodeId, genre, status, description } = current;
    const slug = animeId ? encodeURIComponent(animeId) : null;
    const episodeNumber = /^episode\s+\d+$/i.test(episode?.trim()) ? getEpisodeNumber(episode) : null;
    const isOngoing = status === "ONGOING";
    const episodePath = isOngoing && episodeId ? `/episode/${encodeURIComponent(episodeId)}` : null;
    const saved = animeId ? isWishlisted(animeId) : false;
    const saving = animeId ? isLoading(animeId) : false;
    const synopsis = stripHtml(description);
    const episodeLabel = isOngoing ? `Episode ${episodeNumber}` : `${episodeNumber} episode`;
    const metadata = [episodeNumber && episodeLabel, genre].filter(Boolean);

    function watch(event) {
        if (isLoggedIn || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (!authLoading) openModal({ redirectAction: () => navigate(episodePath) });
    }

    function bookmark() {
        const toggle = () => toggleWishlist({ animeId, title, image });
        if (isLoggedIn) {
            toggle();
            return;
        }
        openModal({ redirectAction: toggle });
    }

    return (
        <div className="home-hero-copy">
            <h1 title={title}>{title}</h1>
            {metadata.length > 0 && <p className="home-hero-meta">{metadata.join(" · ")}</p>}
            {synopsis && <p className="home-hero-synopsis">{synopsis}</p>}
            {(episodePath || slug) && (
                <div className="home-hero-actions">
                    {episodePath && (
                        <Link to={episodePath} className="home-hero-watch" onClick={watch}>
                            <Play size={17} fill="currentColor" aria-hidden="true" />
                            {episodeNumber ? `Tonton episode ${episodeNumber}` : "Tonton episode"}
                        </Link>
                    )}
                    {slug && (
                        <>
                            <Link to={`/anime/detail/${slug}`} className={episodePath ? "home-hero-detail" : "home-hero-watch"}>
                                <Info size={17} aria-hidden="true" /> Lihat detail
                            </Link>
                            <button
                                type="button"
                                className="home-hero-bookmark"
                                aria-label={saved ? "Hapus dari wishlist" : "Simpan ke wishlist"}
                                aria-pressed={saved}
                                title={saved ? "Hapus dari wishlist" : "Simpan ke wishlist"}
                                onClick={bookmark}
                                disabled={saving || authLoading}
                            >
                                {saving ? <Loader2 size={18} className="motion-safe:animate-spin" aria-hidden="true" /> :
                                    saved ? <Check size={18} aria-hidden="true" /> : <Bookmark size={18} aria-hidden="true" />}
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
