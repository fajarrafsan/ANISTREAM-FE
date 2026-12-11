import { useCallback, useRef } from "react";
import { ArrowRight, LoaderCircle, Search, X } from "lucide-react";
import SearchModal from "../../searchModal";
import "./HeaderSearch.css";

export default function DesktopSearch({
    searchQuery,
    setSearchQuery,
    isFocused,
    setIsFocused,
    searchLoading,
    onKeyDown,
    isSearchOpen,
    searchResults,
    searchPhase,
    openSearch,
    onClose,
    onSubmit,
    onRetry,
    onRequestLogin,
}) {
    const desktopSearchRef = useRef(null);
    const inputRef = useRef(null);
    const restoringFocus = useRef(false);
    const hasQuery = Boolean(searchQuery.trim());

    const handleClose = useCallback(() => {
        const anchor = desktopSearchRef.current;
        const restoreFocus = anchor?.querySelector(".site-header-search-popup")?.contains(document.activeElement);
        onClose();
        if (restoreFocus) {
            restoringFocus.current = true;
            inputRef.current?.focus({ preventScroll: true });
            restoringFocus.current = false;
        }
    }, [onClose]);

    return (
        <div
            className="site-header-search site-header-search-desktop"
            ref={desktopSearchRef}
            onBlur={(event) => {
                if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onClose();
            }}
        >
            <form
                role="search"
                aria-label="Pencarian cepat"
                className="site-header-search-field"
                data-active={isFocused || isSearchOpen}
                onSubmit={(event) => { event.preventDefault(); onSubmit(); }}
            >
                {searchLoading
                    ? <LoaderCircle className="site-header-search-glyph motion-safe:animate-spin" size={17} aria-hidden="true" />
                    : <Search className="site-header-search-glyph" size={17} aria-hidden="true" />}
                <input
                    ref={inputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(event) => {
                        setSearchQuery(event.target.value);
                        openSearch();
                    }}
                    onClick={openSearch}
                    onKeyDown={onKeyDown}
                    onFocus={() => {
                        setIsFocused(true);
                        if (!restoringFocus.current) openSearch();
                    }}
                    onBlur={() => setIsFocused(false)}
                    aria-label="Cari anime"
                    placeholder="Cari anime…"
                    autoComplete="off"
                    enterKeyHint="search"
                />

                {searchQuery && (
                    <button
                        className="site-header-search-clear"
                        type="button"
                        aria-label="Hapus pencarian"
                        onClick={() => {
                            setSearchQuery("");
                            inputRef.current?.focus();
                            openSearch();
                        }}
                    >
                        <X size={15} aria-hidden="true" />
                    </button>
                )}
                {hasQuery && (
                    <button className="site-header-search-submit" type="submit" aria-label="Lihat hasil pencarian">
                        <ArrowRight size={16} aria-hidden="true" />
                    </button>
                )}
            </form>

            {isSearchOpen && (
                <SearchModal
                    results={searchResults}
                    query={searchQuery}
                    phase={searchPhase}
                    onClose={handleClose}
                    anchorRef={desktopSearchRef}
                    onSubmit={onSubmit}
                    onRetry={onRetry}
                    onRequestLogin={() => {
                        handleClose();
                        onRequestLogin();
                    }}
                />
            )}
        </div>
    );
}
