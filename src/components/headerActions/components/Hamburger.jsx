import { Menu, X } from "lucide-react";

export default function Hamburger({ menuOpen, setMenuOpen }) {
    const Icon = menuOpen ? X : Menu;

    return (
        <button
            id="header-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuOpen}
            aria-controls="header-mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            className="site-header-icon-button site-header-menu-button"
        >
            <Icon size={20} strokeWidth={1.85} aria-hidden="true" />
        </button>
    );
}
