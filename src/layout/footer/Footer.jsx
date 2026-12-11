import { ArrowUp, ArrowUpRight } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "../../components/brand/BrandLogo";
import { useAuth } from "../../context/AuthContext";
import { useAuthModalActions } from "../../context/AuthModalContext";
import "./site-footer.css";

const navigation = [
    { label: "Beranda", to: "/" },
    { label: "Katalog", to: "/catalog" },
    { label: "Jadwal tayang", to: "/schedule" },
    { label: "Batch episode", to: "/batch" },
    { label: "Daftar anime A–Z", to: "/daftar-anime", staticPage: true },
];

export default function Footer() {
    const { isLoggedIn, isLoading } = useAuth();
    const { openModal } = useAuthModalActions();
    const { pathname } = useLocation();
    const navigate = useNavigate();

    function handleNavigation(event, to) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        if (to !== "/" && !isLoggedIn) {
            event.preventDefault();
            if (!isLoading) {
                openModal({ redirectAction: () => {
                    navigate(to);
                    window.scrollTo({ top: 0, behavior: "instant" });
                } });
            }
            return;
        }

        window.scrollTo({ top: 0, behavior: "instant" });
    }

    function returnToTop() {
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" });
    }

    return (
        <footer className="site-footer">
            <div className="site-footer-shell">
                <div className="site-footer-content">
                    <Link to="/" className="site-footer-logo" aria-label="Rafsanime — beranda" onClick={(event) => handleNavigation(event, "/")}>
                        <BrandLogo />
                    </Link>

                    <nav className="site-footer-navigation" aria-label="Tautan footer">
                        <ul>
                            {navigation.map(({ label, to, staticPage }) => (
                                <li key={to}>
                                    {staticPage ? (
                                        <a href={to}>{label}</a>
                                    ) : (
                                        <Link
                                            to={to}
                                            aria-current={pathname === to || (to !== "/" && pathname.startsWith(`${to}/`)) ? "page" : undefined}
                                            onClick={(event) => handleNavigation(event, to)}
                                        >
                                            {label}
                                        </Link>
                                    )}
                                </li>
                            ))}
                            <li className="site-footer-support">
                                <a href="https://saweria.co/fajarrafsan" target="_blank" rel="noopener noreferrer" aria-label="Dukung di Saweria (membuka tab baru)">
                                    Dukung di Saweria <ArrowUpRight size={15} aria-hidden="true" />
                                </a>
                            </li>
                        </ul>
                    </nav>
                </div>

                <div className="site-footer-meta">
                    <small>© {new Date().getFullYear()} Rafsanime</small>
                    <button type="button" onClick={returnToTop}>
                        Kembali ke atas <ArrowUp size={16} aria-hidden="true" />
                    </button>
                </div>
            </div>
        </footer>
    );
}
