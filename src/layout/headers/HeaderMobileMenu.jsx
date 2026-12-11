import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, ChevronRight, Clapperboard, Download, House, LayoutGrid, LogIn, LogOut, Moon, UserRound } from "lucide-react";
import { NAV_LINKS } from "./HeaderConstants";
import { useAuthModalActions } from "../../context/AuthModalContext";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import "./header-mobile-menu.css";

const navIcons = {
    beranda: House,
    catalog: Clapperboard,
    schedule: CalendarDays,
    batch: Download,
};

const menuId = "header-mobile-menu";

function getMenuTrigger() {
    return document.querySelector(`[aria-controls="${menuId}"]`);
}

export default function HeaderMobileMenu({
    menuOpen,
    isDark,
    activeTab,
    setActiveTab,
    scrollToTop,
    onClose,
}) {
    const { openModal } = useAuthModalActions();
    const { user, isLoggedIn, isLoading, logout } = useAuth();
    const { toggleTheme } = useTheme();
    const navigate = useNavigate();
    const panelRef = useRef(null);

    const displayName = user?.username || user?.name || user?.email || "Pengguna";
    const displayAvatar = user?.profil?.avatar || user?.avatar || user?.profile?.avatar;

    useEffect(() => {
        if (!menuOpen) return;

        const panel = panelRef.current;
        const trigger = getMenuTrigger();
        const frame = requestAnimationFrame(() => {
            const firstLink = panel?.querySelector('nav [aria-current="page"]') || panel?.querySelector("nav a");
            firstLink?.focus({ preventScroll: true });
        });
        const dismissOnEscape = (event) => {
            if (event.key !== "Escape" || event.defaultPrevented) return;
            event.preventDefault();
            trigger?.focus({ preventScroll: true });
            onClose();
        };
        const dismissOnFocusLeave = (event) => {
            if (event.target !== trigger && !panel?.contains(event.target) && event.target.matches(":focus-visible")) onClose();
        };

        document.addEventListener("keydown", dismissOnEscape);
        document.addEventListener("focusin", dismissOnFocusLeave);
        return () => {
            cancelAnimationFrame(frame);
            document.removeEventListener("keydown", dismissOnEscape);
            document.removeEventListener("focusin", dismissOnFocusLeave);
        };
    }, [menuOpen, onClose]);

    function closeAndReturnFocus() {
        getMenuTrigger()?.focus({ preventScroll: true });
        onClose();
    }

    function handleLogin(redirectAction) {
        closeAndReturnFocus();
        openModal({ mode: "login", redirectAction });
    }

    function handleNavClick(event, id, path) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (id !== "beranda" && !isLoggedIn) {
            event.preventDefault();
            if (!isLoading) {
                handleLogin(() => {
                    setActiveTab(id);
                    scrollToTop();
                    navigate(path);
                });
            }
            return;
        }

        setActiveTab(id);
        closeAndReturnFocus();
        scrollToTop();
    }

    return (
        <div
            ref={panelRef}
            id={menuId}
            className="header-mobile-drawer"
            aria-hidden={!menuOpen}
            inert={!menuOpen}
            data-open={menuOpen}
        >
            <div className="header-mobile-drawer-panel">
                <nav aria-label="Navigasi utama seluler" className="header-mobile-drawer-nav">
                    {NAV_LINKS.map(({ id, name }) => {
                        const Icon = navIcons[id] || LayoutGrid;
                        const path = id === "beranda" ? "/" : `/${id}`;
                        const selected = activeTab === id;

                        return (
                            <Link
                                key={id}
                                to={path}
                                className="header-mobile-drawer-row"
                                aria-current={selected ? "page" : undefined}
                                onClick={(event) => handleNavClick(event, id, path)}
                            >
                                <span className="header-mobile-drawer-icon"><Icon size={18} aria-hidden="true" /></span>
                                <span className="header-mobile-drawer-copy">{name}</span>
                                <ChevronRight size={16} className="header-mobile-drawer-chevron" aria-hidden="true" />
                            </Link>
                        );
                    })}
                </nav>

                <div className="header-mobile-drawer-controls">
                    <button type="button" role="switch" aria-checked={isDark} onClick={toggleTheme} className="header-mobile-drawer-row">
                        <span className="header-mobile-drawer-icon"><Moon size={18} aria-hidden="true" /></span>
                        <span className="header-mobile-drawer-copy">Mode gelap</span>
                        <span className="header-mobile-drawer-switch" aria-hidden="true"><span /></span>
                    </button>

                    {isLoggedIn ? (
                        <>
                            <Link
                                to="/profile"
                                className="header-mobile-drawer-row header-mobile-drawer-profile"
                                aria-label={`Profil saya, ${displayName}`}
                                aria-current={activeTab === "profile" ? "page" : undefined}
                                onClick={(event) => handleNavClick(event, "profile", "/profile")}
                            >
                                <span className="header-mobile-drawer-icon header-mobile-drawer-avatar">
                                    <UserRound size={18} aria-hidden="true" />
                                    {displayAvatar && (
                                        <img key={displayAvatar} src={displayAvatar} alt="" onError={(event) => { event.currentTarget.hidden = true; }} />
                                    )}
                                </span>
                                <span className="header-mobile-drawer-copy">
                                    <strong>{displayName}</strong>
                                    {user?.email && user.email !== displayName && <small>{user.email}</small>}
                                </span>
                                <ChevronRight size={16} className="header-mobile-drawer-chevron" aria-hidden="true" />
                            </Link>
                            <button type="button" className="header-mobile-drawer-row header-mobile-drawer-logout" onClick={() => {
                                closeAndReturnFocus();
                                logout();
                            }}>
                                <span className="header-mobile-drawer-icon"><LogOut size={18} aria-hidden="true" /></span>
                                <span className="header-mobile-drawer-copy">Keluar akun</span>
                            </button>
                        </>
                    ) : (
                        <button type="button" className="header-mobile-drawer-login" onClick={() => handleLogin()} disabled={isLoading}>
                            <LogIn size={18} aria-hidden="true" />
                            Masuk ke akun
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
