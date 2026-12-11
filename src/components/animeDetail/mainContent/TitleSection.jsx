import { useRef } from "react";
import { Bookmark, Film, ListVideo, LoaderCircle, Play, Share2, Star, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { useAuthModalActions } from "../../../context/AuthModalContext";
import { useWishlist } from "../../../context/WishlistContext";
import useToast from "../../../hooks/useToast";
import {
    buildTrailerEmbedUrl, getAnimeId, getAnimeTitle, getAnimeTitleParts,
    getDetailEpisodeNumber, getDetailEpisodeSlug, getSeasonYear,
} from "../../../utils/animeDetailUtils";

const statuses = {
    FINISHED: "Tamat",
    COMPLETE: "Tamat",
    RELEASING: "Sedang tayang",
    ONGOING: "Sedang tayang",
    NOT_YET_RELEASED: "Segera tayang",
    CANCELLED: "Dibatalkan",
    HIATUS: "Jeda tayang",
};

function getFirstEpisodeSlug(episodes) {
    let firstSlug = "";
    let firstNumber = Infinity;

    for (const episode of episodes) {
        const slug = getDetailEpisodeSlug(episode);
        if (!slug) continue;
        const number = getDetailEpisodeNumber(episode.title, slug);
        if (number > 0 && number < firstNumber) {
            firstSlug = slug;
            firstNumber = number;
        } else if (firstNumber === Infinity) {
            firstSlug = slug;
        }
    }

    return firstSlug;
}

function ShareAction({ title }) {
    const dialog = useRef(null);
    const linkField = useRef(null);
    const toast = useToast();
    const pageUrl = window.location.origin + window.location.pathname;
    const url = encodeURIComponent(pageUrl);
    const text = encodeURIComponent(title);
    const destinations = [
        ["WhatsApp", `https://api.whatsapp.com/send?text=${text}%20${url}`],
        ["Telegram", `https://t.me/share/url?url=${url}&text=${text}`],
        ["X", `https://twitter.com/intent/tweet?text=${text}&url=${url}`],
        ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${url}`],
    ];

    async function copyLink() {
        try {
            await navigator.clipboard.writeText(pageUrl);
            toast.success("Tautan disalin.");
            dialog.current?.close();
        } catch {
            linkField.current?.focus();
            linkField.current?.select();
        }
    }

    return (
        <>
            <button type="button" aria-label="Bagikan" title="Bagikan" className="detail-hero-action detail-icon-action" onClick={() => dialog.current?.showModal()}>
                <Share2 size={17} aria-hidden="true" />
            </button>
            <dialog ref={dialog} className="detail-share" aria-labelledby="detail-share-title" onClick={(event) => {
                if (event.target === event.currentTarget) event.currentTarget.close();
            }}>
                <div className="detail-share-body">
                    <header>
                        <h2 id="detail-share-title">Bagikan anime</h2>
                        <form method="dialog">
                            <button type="submit" className="detail-inline-button" aria-label="Tutup bagikan">
                                <X size={18} aria-hidden="true" />
                            </button>
                        </form>
                    </header>
                    <div className="detail-share-links">
                        {destinations.map(([name, href]) => (
                            <a key={name} href={href} target="_blank" rel="noopener noreferrer">{name}</a>
                        ))}
                    </div>
                    <div className="detail-share-copy">
                        <input ref={linkField} value={pageUrl} readOnly aria-label="Tautan anime" />
                        <button type="button" className="detail-inline-button" onClick={copyLink}>Salin tautan</button>
                    </div>
                </div>
            </dialog>
        </>
    );
}

export default function TitleSection({ anime }) {
    const navigate = useNavigate();
    const { isLoggedIn, isLoading: authLoading } = useAuth();
    const { openModal } = useAuthModalActions();
    const { isWishlisted, isLoading, toggleWishlist } = useWishlist();

    const originalTitle = getAnimeTitle(anime);
    const { native, romaji } = getAnimeTitleParts(anime);
    const title = romaji || originalTitle;
    const alternateTitle = [native, originalTitle].find((candidate) => candidate && candidate !== title);
    const animeId = getAnimeId(anime);
    const firstSlug = getFirstEpisodeSlug(Array.isArray(anime.episodes) ? anime.episodes : []);
    const watchPath = firstSlug ? `/episode/${encodeURIComponent(firstSlug)}` : "";
    const year = getSeasonYear(anime);
    const label = statuses[anime.status];
    const score = anime.averageScore > 0 ? (anime.averageScore / 10).toFixed(1) : null;
    const metadata = [year, anime.format === "MOVIE" ? "Film" : anime.format, label].filter(Boolean);
    const genres = anime.genres?.filter(Boolean) ?? [];
    const saved = animeId ? isWishlisted(animeId) : false;
    const saving = animeId ? isLoading(animeId) : false;
    const canShowTrailer = Boolean(buildTrailerEmbedUrl(anime.trailer));

    function watch(event) {
        if (isLoggedIn || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (!authLoading) openModal({ mode: "login", redirectAction: () => navigate(watchPath) });
    }

    function toggleSaved() {
        const save = () => toggleWishlist({
            animeId,
            title,
            image: anime.poster || anime.coverImage?.extraLarge || anime.coverImage?.large || "",
        });
        if (isLoggedIn) save();
        else openModal({ mode: "login", redirectAction: save });
    }

    return (
        <>
            <div className="detail-copy">
                <h1 id="detail-title">{title}</h1>
                {alternateTitle && <p className="detail-alternate-title">{alternateTitle}</p>}
                {(metadata.length > 0 || score) && (
                    <ul className="detail-hero-meta" aria-label="Informasi singkat">
                        {metadata.map((item) => <li key={item}>{item}</li>)}
                        {score && (
                            <li title="Skor AniList">
                                <Star size={14} strokeWidth={1.9} aria-hidden="true" />
                                <span className="sr-only">Skor AniList </span>{score}/10
                            </li>
                        )}
                    </ul>
                )}
                {genres.length > 0 && <p className="detail-hero-genres">{genres.slice(0, 4).join(" · ")}</p>}
            </div>
            <div className="detail-actions">
                {watchPath && (
                    <Link to={watchPath} className="detail-hero-action detail-primary-action" onClick={watch}>
                        <Play size={16} fill="currentColor" aria-hidden="true" /> Mulai nonton
                    </Link>
                )}
                <a href="#episode" className={watchPath ? "detail-hero-action" : "detail-hero-action detail-primary-action"}>
                    <ListVideo size={17} aria-hidden="true" /> Lihat episode
                </a>
                <div className="detail-hero-tools">
                    {canShowTrailer && (
                        <a href="#section-trailer" className="detail-hero-action">
                            <Film size={16} aria-hidden="true" /> Trailer
                        </a>
                    )}
                    {animeId && (
                        <button
                            type="button"
                            aria-label={saved ? "Hapus dari wishlist" : "Simpan ke wishlist"}
                            aria-pressed={saved}
                            title={saved ? "Hapus dari wishlist" : "Simpan ke wishlist"}
                            className="detail-hero-action detail-icon-action"
                            disabled={authLoading || saving}
                            onClick={toggleSaved}
                        >
                            {saving
                                ? <LoaderCircle size={17} className="motion-safe:animate-spin" aria-hidden="true" />
                                : <Bookmark size={17} fill={saved ? "currentColor" : "none"} aria-hidden="true" />}
                        </button>
                    )}
                    <ShareAction title={title} />
                </div>
            </div>
        </>
    );
}
