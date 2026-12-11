import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, LogIn, LogOut, UserRound } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export default function AuthSection({ isLoggedIn, authLoading, user, avatarUrl, openModal, onLogout }) {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const containerRef = useRef(null);
    const triggerRef = useRef(null);
    const dropdownId = useId();
    const location = useLocation();
    const name = user?.username || user?.name || user?.email?.split("@")[0] || "Akun";

    useEffect(() => { setDropdownOpen(false); }, [location.key]);

    useEffect(() => {
        if (!dropdownOpen) return;
        function closeOutside(event) {
            if (!containerRef.current?.contains(event.target)) setDropdownOpen(false);
        }
        document.addEventListener("pointerdown", closeOutside);
        return () => document.removeEventListener("pointerdown", closeOutside);
    }, [dropdownOpen]);

    async function handleLogout() {
        setLoggingOut(true);
        try {
            await onLogout();
        } finally {
            setLoggingOut(false);
            setDropdownOpen(false);
        }
    }

    if (!isLoggedIn) {
        return (
            <button disabled={authLoading} type="button" className="site-header-login" aria-label="Masuk" title="Masuk" onClick={() => openModal({ mode: "login" })}>
                <LogIn size={17} strokeWidth={1.9} aria-hidden="true" />
                <span>Masuk</span>
            </button>
        );
    }

    return (
        <div
            ref={containerRef}
            className="site-header-account"
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setDropdownOpen(false);
            }}
            onKeyDown={(event) => {
                if (!dropdownOpen || event.key !== "Escape") return;
                event.preventDefault();
                setDropdownOpen(false);
                triggerRef.current?.focus();
            }}
        >
            <button
                ref={triggerRef}
                type="button"
                className="site-header-account-button"
                aria-label="Menu akun"
                aria-expanded={dropdownOpen}
                aria-controls={dropdownId}
                onClick={() => setDropdownOpen((value) => !value)}
            >
                <span className="site-header-avatar" aria-hidden="true">
                    {name.charAt(0).toUpperCase()}
                    {avatarUrl && <img key={avatarUrl} src={avatarUrl} alt="" onError={(event) => { event.currentTarget.hidden = true; }} />}
                </span>
                <span className="site-header-account-name">{name}</span>
                <ChevronDown size={15} aria-hidden="true" className="site-header-account-chevron" />
            </button>

            <div id={dropdownId} className="site-header-account-panel" hidden={!dropdownOpen}>
                <div className="site-header-account-summary">
                    <strong>{name}</strong>
                    {user?.email && <span>{user.email}</span>}
                </div>
                <Link to="/profile" onClick={() => setDropdownOpen(false)} aria-current={location.pathname === "/profile" ? "page" : undefined}>
                    <UserRound size={17} aria-hidden="true" /> Profil saya
                </Link>
                <button className="site-header-sign-out" type="button" disabled={loggingOut} onClick={handleLogout}>
                    <LogOut size={17} aria-hidden="true" /> {loggingOut ? "Keluar…" : "Keluar"}
                </button>
            </div>
        </div>
    );
}
