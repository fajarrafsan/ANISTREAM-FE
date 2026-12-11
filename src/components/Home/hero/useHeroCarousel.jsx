import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

const AUTO_INTERVAL = 9000;

export default function useHeroCarousel(total, interacting) {
    const [slide, setSlide] = useState(0);
    const [paused, setPaused] = useState(false);
    const [hidden, setHidden] = useState(() => document.hidden);
    const reduced = useReducedMotion();
    const index = total > 0 ? slide % total : 0;
    const rotating = total > 1 && !paused && !hidden && !interacting && !reduced;

    const goTo = (target) => {
        if (total > 1) setSlide(((target % total) + total) % total);
    };

    useEffect(() => {
        const handleVisibility = () => setHidden(document.hidden);
        document.addEventListener("visibilitychange", handleVisibility);
        return () => document.removeEventListener("visibilitychange", handleVisibility);
    }, []);

    useEffect(() => {
        if (!rotating) return;

        const timer = setTimeout(() => setSlide((current) => (current + 1) % total), AUTO_INTERVAL);
        return () => clearTimeout(timer);
    }, [index, rotating, total]);

    return { index, goTo, rotating, reduced, paused, togglePause: () => setPaused((value) => !value) };
}
