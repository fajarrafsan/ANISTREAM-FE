import { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { useAuthModalActions } from "../../../context/AuthModalContext";
import useToast from "../../../hooks/useToast";
import AnimeGrid from "./AnimeGrid";
import "./HomeCollections.css";

export default function AnimeSection({ id, title, subtitle, animeList = [], to }) {
    const headingId = useId();
    const railId = useId();
    const railRef = useRef(null);
    const [edges, setEdges] = useState({ back: false, forward: false });
    const navigate = useNavigate();
    const { isLoggedIn, isLoading } = useAuth();
    const { openModal } = useAuthModalActions();
    const toast = useToast();

    useEffect(() => {
        const rail = railRef.current;
        if (!rail) return;

        const measure = () => {
            const back = rail.scrollLeft > 2;
            const forward = rail.scrollLeft < rail.scrollWidth - rail.clientWidth - 2;
            setEdges(current => current.back === back && current.forward === forward ? current : { back, forward });
        };

        measure();
        const resize = new ResizeObserver(measure);
        resize.observe(rail);
        rail.addEventListener("scroll", measure, { passive: true });
        return () => {
            resize.disconnect();
            rail.removeEventListener("scroll", measure);
        };
    }, [animeList.length]);

    function scrollRail(direction) {
        const rail = railRef.current;
        const first = rail?.firstElementChild;
        if (!first || !(direction < 0 ? edges.back : edges.forward)) return;

        const gap = Number.parseFloat(getComputedStyle(rail).columnGap) || 0;
        const step = first.getBoundingClientRect().width + gap;
        const itemsPerPage = Math.max(1, Math.floor((rail.clientWidth + gap + 1) / step));
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        rail.scrollBy({ left: direction * itemsPerPage * step, behavior: reduceMotion ? "instant" : "smooth" });
    }

    const handleViewAll = (event) => {
        if (
            isLoggedIn || event.defaultPrevented || event.button !== 0 ||
            event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
        ) return;

        event.preventDefault();
        if (isLoading) return;
        toast.warning("Silakan login terlebih dahulu untuk melihat katalog.", 3000);
        openModal({ redirectAction: () => navigate(to) });
    };

    return (
        <section id={id} className="home-collection" aria-labelledby={headingId}>
            <div className="home-collection-heading">
                <div>
                    <h2 id={headingId}>{title}</h2>
                    {subtitle && <p>{subtitle}</p>}
                </div>
                <div className="home-collection-actions">
                    {to && (
                        <Link to={to} onClick={handleViewAll} className="home-collection-link" aria-label={`Lihat semua: ${title}`}>
                            Lihat semua <ChevronRight size={16} aria-hidden="true" />
                        </Link>
                    )}
                    {(edges.back || edges.forward) && (
                        <div className="home-collection-controls" role="group" aria-label={`Kontrol rak ${title}`}>
                            <button type="button" aria-controls={railId} aria-label={`Geser ${title} ke kiri`} aria-disabled={!edges.back} onClick={() => scrollRail(-1)}>
                                <ChevronLeft size={19} aria-hidden="true" />
                            </button>
                            <button type="button" aria-controls={railId} aria-label={`Geser ${title} ke kanan`} aria-disabled={!edges.forward} onClick={() => scrollRail(1)}>
                                <ChevronRight size={19} aria-hidden="true" />
                            </button>
                        </div>
                    )}
                </div>
            </div>
            {animeList.length
                ? <AnimeGrid animes={animeList} railRef={railRef} railId={railId} labelledBy={headingId} />
                : <p className="home-collection-empty">Belum ada judul di koleksi ini.</p>}
        </section>
    );
}
