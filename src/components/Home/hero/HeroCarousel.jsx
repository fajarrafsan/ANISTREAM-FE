import { useRef, useState } from "react";
import HeroArtwork from "./HeroArtwork";
import HeroContent from "./HeroContent";
import HeroFilmstrip from "./HeroFilmstrip";
import useHeroCarousel from "./useHeroCarousel";
import "./home-hero.css";

export default function HeroCarousel({ animeList = [] }) {
    const total = animeList.length;
    const [pointerInside, setPointerInside] = useState(false);
    const [focusInside, setFocusInside] = useState(false);
    const touchStart = useRef(null);
    const { index, goTo, rotating, reduced, paused, togglePause } = useHeroCarousel(total, pointerInside || focusInside);
    const current = animeList[index];

    const previous = () => goTo(index - 1);
    const next = () => goTo(index + 1);

    function handleKeyDown(event) {
        if (total < 2 || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        if (event.key === "ArrowLeft") previous();
        else next();
    }

    function handleTouchStart(event) {
        touchStart.current = null;
        if (total < 2 || event.touches.length !== 1 || event.target.closest("a, button")) return;
        const { clientX, clientY } = event.touches[0];
        touchStart.current = { x: clientX, y: clientY };
    }

    function handleTouchEnd(event) {
        const start = touchStart.current;
        touchStart.current = null;
        if (!start || event.touches.length) return;
        const { clientX, clientY } = event.changedTouches[0];
        const dx = clientX - start.x;
        const dy = clientY - start.y;
        if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
        if (dx < 0) next();
        else previous();
    }

    if (!current) return null;

    return (
        <section
            className="home-hero"
            aria-roledescription="karusel"
            aria-label="Anime unggulan"
            onKeyDown={handleKeyDown}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={() => { touchStart.current = null; }}
            onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setPointerInside(true);
            }}
            onPointerLeave={(event) => {
                if (event.pointerType === "mouse") setPointerInside(false);
            }}
            onFocusCapture={() => setFocusInside(true)}
            onBlurCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setFocusInside(false);
            }}
        >
            <div className="home-hero-art" aria-hidden="true">
                <HeroArtwork key={current.animeId ?? index} banner={current.banner} poster={current.image} priority={index === 0} />
            </div>
            <div className="home-hero-inner">
                <HeroContent current={current} />
                {total > 1 && (
                    <HeroFilmstrip
                        items={animeList}
                        currentIndex={index}
                        onSelect={goTo}
                        onPrev={previous}
                        onNext={next}
                        paused={paused}
                        onTogglePause={reduced ? undefined : togglePause}
                    />
                )}
            </div>
            <p className="sr-only" aria-live={rotating ? "off" : "polite"} aria-atomic="true">
                {current.title}
            </p>
        </section>
    );
}
