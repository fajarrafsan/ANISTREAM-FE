import { useState, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthModalActions } from "../../context/AuthModalContext";
import { useAuth } from "../../context/AuthContext";
import useAnimeSearch from "../../hooks/useSearchAnime";
import { getImageUrl } from "../../components/headerActions/constants";
import DesktopSearch from "../../components/headerActions/components/DesktopSearch";
import MobileSearch from "../../components/headerActions/components/SearchMobile";
import ThemeToggle from "../../components/headerActions/components/ThemeToggle";
import AuthSection from "../../components/headerActions/components/AuthSection";
import Hamburger from "../../components/headerActions/components/Hamburger";

export default function HeaderActions({
    isDark,
    toggleTheme,
    menuOpen,
    setMenuOpen,
    isMobile,
    mobileSearchOpen,
    setMobileSearchOpen,
}) {
    const { openModal } = useAuthModalActions();
    const { isLoggedIn, isLoading: authLoading, logout, user } = useAuth();
    const navigate = useNavigate();
    const { key: locationKey } = useLocation();

    const [isFocused, setIsFocused] = useState(false);
    const searchTriggerRef = useRef(null);

    const {
        query: searchQuery,
        setQuery: setSearchQuery,
        results: searchResults,
        isOpen: isSearchOpen,
        phase: searchPhase,
        openSearch,
        searchAnime,
        closeSearch,
        resetSearch,
    } = useAnimeSearch();

    const searchKeyword = searchQuery.trim();
    const searchLoading = searchPhase === "loading";
    const avatarUrl = getImageUrl(user?.profil?.avatar || user?.profile?.avatar || user?.avatar, null);

    useEffect(() => {
        if (!isSearchOpen || !isLoggedIn || searchKeyword.length < 2 || searchPhase !== "idle") return;

        const timer = setTimeout(() => searchAnime(searchKeyword), 320);
        return () => clearTimeout(timer);
    }, [isSearchOpen, isLoggedIn, searchKeyword, searchPhase, searchAnime]);

    const handleCloseSearch = useCallback(() => {
        closeSearch();
        setIsFocused(false);
    }, [closeSearch]);

    const handleCloseMobileSearch = useCallback(() => {
        setMobileSearchOpen(false);
        setIsFocused(false);
        resetSearch();
    }, [setMobileSearchOpen, resetSearch]);

    useLayoutEffect(() => {
        handleCloseMobileSearch();
    }, [isMobile, locationKey, handleCloseMobileSearch]);

    const handleSearchLogin = useCallback((redirectAction) => {
        // Lepaskan kunci gulir pencarian sebelum dialog masuk mengambil alih.
        flushSync(() => {
            if (mobileSearchOpen) handleCloseMobileSearch();
            else handleCloseSearch();
        });
        if (mobileSearchOpen) searchTriggerRef.current?.focus({ preventScroll: true });
        openModal({ mode: "login", redirectAction });
    }, [mobileSearchOpen, handleCloseMobileSearch, handleCloseSearch, openModal]);

    const handleLocalSubmit = useCallback(() => {
        if (!searchKeyword || authLoading) return;
        const goToResults = () => {
            handleCloseMobileSearch();
            navigate(`/search?q=${encodeURIComponent(searchKeyword)}`);
        };

        if (isLoggedIn) goToResults();
        else handleSearchLogin(goToResults);
    }, [searchKeyword, authLoading, isLoggedIn, navigate, handleCloseMobileSearch, handleSearchLogin]);

    function handleGuestPrompt() {
        if (searchKeyword) handleLocalSubmit();
        else if (!authLoading) handleSearchLogin();
    }

    function retryPreview() {
        searchAnime(searchKeyword);
    }

    const handleLocalKeyDown = useCallback((e) => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === "Enter") {
            e.preventDefault();
            handleLocalSubmit();
        }
        if (e.key === "Escape") {
            e.preventDefault();
            if (mobileSearchOpen) {
                handleCloseMobileSearch();
            } else {
                handleCloseSearch();
            }
        }
    }, [handleLocalSubmit, mobileSearchOpen, handleCloseMobileSearch, handleCloseSearch]);

    return (
        <div className="site-header-actions" data-expanded={mobileSearchOpen}>
            <DesktopSearch
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                isFocused={isFocused}
                setIsFocused={setIsFocused}
                searchLoading={searchLoading}
                onKeyDown={handleLocalKeyDown}
                isSearchOpen={isSearchOpen && !mobileSearchOpen}
                searchResults={searchResults}
                searchPhase={searchPhase}
                openSearch={openSearch}
                onClose={handleCloseSearch}
                onSubmit={handleLocalSubmit}
                onRetry={retryPreview}
                onRequestLogin={handleGuestPrompt}
            />

            <MobileSearch
                triggerRef={searchTriggerRef}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                searchLoading={searchLoading}
                onSubmit={handleLocalSubmit}
                onRetry={retryPreview}
                onRequestLogin={handleGuestPrompt}
                onKeyDown={handleLocalKeyDown}
                onCloseMobileSearch={handleCloseMobileSearch}
                isSearchOpen={isSearchOpen}
                searchResults={searchResults}
                searchPhase={searchPhase}
                openSearch={openSearch}
                mobileSearchOpen={mobileSearchOpen}
                setMobileSearchOpen={setMobileSearchOpen}
            />

            {!mobileSearchOpen && (
                <ThemeToggle isDark={isDark} toggleTheme={toggleTheme} />
            )}

            {!mobileSearchOpen && (
                <AuthSection
                    isLoggedIn={isLoggedIn}
                    authLoading={authLoading}
                    user={user}
                    avatarUrl={avatarUrl}
                    openModal={openModal}
                    onLogout={logout}
                />
            )}

            {!mobileSearchOpen && (
                <Hamburger menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
            )}
        </div>
    );
}
