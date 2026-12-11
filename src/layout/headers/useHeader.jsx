import { useState, useEffect, useCallback } from "react";

export default function useHeader() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const syncScrolled = () => setIsScrolled(window.scrollY > 12);
        window.addEventListener("scroll", syncScrolled, { passive: true });
        syncScrolled();
        return () => window.removeEventListener("scroll", syncScrolled);
    }, []);

    const scrollToTop = useCallback(() => {
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" });
        setMenuOpen(false);
    }, []);

    return {
        menuOpen,
        setMenuOpen,
        isScrolled,
        scrollToTop,
    };
}
