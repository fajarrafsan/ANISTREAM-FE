import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useAuthModalActions } from "../../context/AuthModalContext";
import { NAV_LINKS } from "./HeaderConstants";

export default function HeaderDesktopNav({ activeTab, scrollToTop }) {
    const { isLoggedIn, isLoading } = useAuth();
    const { openModal } = useAuthModalActions();
    const navigate = useNavigate();

    function handleNav(event, id, to) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        if (id !== "beranda" && !isLoggedIn) {
            event.preventDefault();
            if (!isLoading) openModal({ redirectAction: () => { navigate(to); scrollToTop(); } });
            return;
        }

        scrollToTop();
    }

    return (
        <nav aria-label="Navigasi utama" className="site-header-nav">
            {NAV_LINKS.map(({ id, name }) => {
                const to = id === "beranda" ? "/" : `/${id}`;
                return (
                    <Link key={id} to={to} aria-current={activeTab === id ? "page" : undefined} onClick={(event) => handleNav(event, id, to)}>
                        {name}
                    </Link>
                );
            })}
        </nav>
    );
}
