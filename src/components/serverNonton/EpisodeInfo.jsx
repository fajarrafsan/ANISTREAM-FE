import { Bookmark, Link2, LoaderCircle, Maximize2, Minimize2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useAuthModalActions } from "../../context/AuthModalContext";
import { useWishlist } from "../../context/WishlistContext";
import useToast from "../../hooks/useToast";

export default function EpisodeInfo({ episode, animeTitle, episodeLabel, theaterMode, onToggleTheater }) {
    const { isLoggedIn, isLoading: authLoading } = useAuth();
    const { openModal } = useAuthModalActions();
    const { toggleWishlist, isWishlisted, isLoading } = useWishlist();
    const toast = useToast();
    const { animeId, poster, releasedOn } = episode;
    const saved = animeId ? isWishlisted(animeId) : false;
    const saving = animeId ? isLoading(animeId) : false;
    const TheaterIcon = theaterMode ? Minimize2 : Maximize2;

    function bookmark() {
        const toggle = () => toggleWishlist({ animeId, title: animeTitle, image: poster ?? null });
        if (isLoggedIn) toggle();
        else openModal({ mode: "login", redirectAction: toggle });
    }

    async function copyUrl() {
        try {
            const url = new URL(window.location.href);
            url.hash = "";
            await navigator.clipboard.writeText(url.href);
            toast.success("Tautan episode disalin.", 2500);
        } catch {
            toast.error("Tautan episode belum bisa disalin.", 2500);
        }
    }

    return (
        <header className="watch-episode-info">
            <div className="watch-episode-title">
                <p className="watch-episode-label">{episodeLabel}</p>
                <h1 id="watch-title">{animeTitle}</h1>
                {releasedOn && <p className="watch-release">{releasedOn}</p>}
            </div>
            <div className="watch-tools">
                <button
                    type="button"
                    className="watch-button watch-theater-control"
                    aria-pressed={theaterMode}
                    onClick={onToggleTheater}
                >
                    <TheaterIcon size={17} aria-hidden="true" /> Mode bioskop
                </button>
                {animeId && (
                    <button
                        type="button"
                        className="watch-button watch-icon-button"
                        aria-label={saved ? "Hapus dari wishlist" : "Simpan ke wishlist"}
                        title={saved ? "Hapus dari wishlist" : "Simpan ke wishlist"}
                        aria-pressed={saved}
                        disabled={authLoading || saving}
                        onClick={bookmark}
                    >
                        {saving ? <LoaderCircle size={17} className="motion-safe:animate-spin" aria-hidden="true" /> :
                            <Bookmark size={17} fill={saved ? "currentColor" : "none"} aria-hidden="true" />}
                    </button>
                )}
                <button type="button" className="watch-button watch-icon-button" aria-label="Salin tautan episode" title="Salin tautan episode" onClick={copyUrl}>
                    <Link2 size={17} aria-hidden="true" />
                </button>
            </div>
        </header>
    );
}
