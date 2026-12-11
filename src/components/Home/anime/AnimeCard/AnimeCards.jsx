import { useState } from "react";
import { Bookmark, Film, Play, Star } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../../context/AuthContext";
import { useAuthModalActions } from "../../../../context/AuthModalContext";
import { useWishlist } from "../../../../context/WishlistContext";
import useToast from "../../../../hooks/useToast";
import { getEpisodeNumber } from "../../../../utils/relatedUtils";

function Poster({ src }) {
    const [failed, setFailed] = useState(false);

    return src && !failed
        ? <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />
        : <Film size={32} aria-hidden="true" />;
}

export default function AnimeCards({ anime }) {
    const navigate = useNavigate();
    const toast = useToast();
    const { isLoggedIn, isLoading: authLoading } = useAuth();
    const { openModal } = useAuthModalActions();
    const { toggleWishlist, isWishlisted, isLoading } = useWishlist();
    const { animeId, title, image, rating, status, episode, episodeId } = anime;
    const slug = animeId ? encodeURIComponent(animeId) : "";
    const isBookmarked = Boolean(animeId && isWishlisted(animeId));
    const isSaving = Boolean(animeId && isLoading(animeId));
    const episodeNumber = getEpisodeNumber(episode || "");
    const isOngoing = status === "ONGOING";
    const episodePath = isOngoing && episodeId
        ? `/episode/${encodeURIComponent(episodeId)}`
        : null;
    const episodeLabel = episodeNumber ? (isOngoing ? `Ep ${episodeNumber}` : `${episodeNumber} episode`) : "";

    const handleBookmark = () => {
        if (!isLoggedIn) {
            toast.warning("Silakan login terlebih dahulu untuk menyimpan anime.", 3000);
            openModal();
            return;
        }
        toggleWishlist(anime);
    };

    const handleWatch = (event) => {
        if (
            isLoggedIn || event.defaultPrevented || event.button !== 0 ||
            event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
        ) return;

        event.preventDefault();
        if (authLoading) return;
        toast.warning("Silakan login terlebih dahulu untuk menonton.", 3000);
        openModal({ redirectAction: () => navigate(episodePath) });
    };

    const content = (
        <>
            <div className="home-anime-poster">
                <Poster key={image} src={image} />
            </div>
            <h3 title={title}>{title}</h3>
        </>
    );

    return (
        <article className="home-anime-card">
            {slug ? (
                <Link className="home-anime-detail" to={`/anime/detail/${slug}`}>{content}</Link>
            ) : (
                <div className="home-anime-detail">{content}</div>
            )}
            {slug && (
                <button
                    className="home-anime-bookmark"
                    type="button"
                    aria-label={`Wishlist ${title}`}
                    aria-pressed={isBookmarked}
                    title={isBookmarked ? "Hapus dari wishlist" : "Simpan ke wishlist"}
                    onClick={handleBookmark}
                    disabled={isSaving || authLoading}
                >
                    <Bookmark size={18} fill={isBookmarked ? "currentColor" : "none"} aria-hidden="true" />
                </button>
            )}
            <div className="home-anime-card-meta">
                {episodePath && (
                    <Link to={episodePath} onClick={handleWatch} className="home-anime-episode" aria-label={episodeNumber ? `Tonton ${title} episode ${episodeNumber}` : `Tonton ${title}`}>
                        <Play size={12} fill="currentColor" aria-hidden="true" /> {episodeLabel || "Tonton"}
                    </Link>
                )}
                {!episodePath && episodeLabel && <span>{episodeLabel}</span>}
                {Number(rating) > 0 && (
                    <span className="home-anime-score" aria-label={`Skor ${rating} dari 10`}>
                        <Star size={12} aria-hidden="true" />
                        {rating}
                    </span>
                )}
            </div>
        </article>
    );
}
