import { useCallback, useEffect, useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import useBreakpoint from "../../components/headerActions/hooks/useBreakPoint";
import useHeader from "./useHeader";
import HeaderLogo from "./HeaderLogo";
import HeaderDesktopNav from "./HeaderDesktopNav";
import HeaderMobileMenu from "./HeaderMobileMenu";
import HeaderActions from "./HeaderActions";
import "./site-header.css";

export default function Header({ activeTab, setActiveTab }) {
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === "dark";
    const { menuOpen, setMenuOpen, isScrolled, scrollToTop } = useHeader();
    const { isMobile, isDesktop } = useBreakpoint();
    const [searchExpanded, setSearchExpanded] = useState(false);
    const mobileSearchOpen = isMobile && searchExpanded;
    const showMenu = !isDesktop && menuOpen;

    useEffect(() => {
        if (isDesktop) setMenuOpen(false);
    }, [isDesktop, setMenuOpen]);

    const closeMenu = useCallback(() => setMenuOpen(false), [setMenuOpen]);
    const handleMobileSearchChange = useCallback((open) => {
        setSearchExpanded(open);
        if (open) closeMenu();
    }, [closeMenu]);

    return (
        <header className="site-header" data-raised={isScrolled || mobileSearchOpen || showMenu}>
            <div className="site-header-bar">
                <div className="site-header-row">
                    <HeaderLogo scrollToTop={scrollToTop} mobileSearchOpen={mobileSearchOpen} />
                    <HeaderDesktopNav activeTab={activeTab} scrollToTop={scrollToTop} />
                    <div className="site-header-tools" data-expanded={mobileSearchOpen}>
                        <HeaderActions
                            isDark={isDark}
                            toggleTheme={toggleTheme}
                            menuOpen={showMenu}
                            setMenuOpen={setMenuOpen}
                            isMobile={isMobile}
                            mobileSearchOpen={mobileSearchOpen}
                            setMobileSearchOpen={handleMobileSearchChange}
                        />
                    </div>
                </div>
            </div>

            {showMenu && (
                <div
                    className="site-header-scrim"
                    aria-hidden="true"
                    onClick={() => {
                        document.getElementById("header-menu-toggle")?.focus({ preventScroll: true });
                        closeMenu();
                    }}
                />
            )}
            <HeaderMobileMenu
                menuOpen={showMenu}
                isDark={isDark}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                scrollToTop={scrollToTop}
                onClose={closeMenu}
            />
        </header>
    );
}
