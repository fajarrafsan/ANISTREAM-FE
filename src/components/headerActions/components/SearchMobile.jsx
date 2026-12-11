import { useCallback, useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { ArrowRight, LoaderCircle, Search, X } from "lucide-react";
import SearchModal from "../../searchModal";
import "./HeaderSearch.css";

export default function MobileSearch({
    searchQuery,
    setSearchQuery,
    searchLoading,
    onSubmit,
    onRetry,
    onRequestLogin,
    onKeyDown,
    onCloseMobileSearch,
    isSearchOpen,
    searchResults,
    searchPhase,
    openSearch,
    mobileSearchOpen,
    setMobileSearchOpen,
    triggerRef,
}) {
    const mobileSearchRef = useRef(null);
    const internalTriggerRef = useRef(null);
    const openerRef = triggerRef ?? internalTriggerRef;
    const inputRef = useRef(null);
    const restoreFocus = useRef(false);
    useLayoutEffect(() => {
        if (mobileSearchOpen || !restoreFocus.current) return;
        restoreFocus.current = false;
        openerRef.current?.focus({ preventScroll: true });
    }, [mobileSearchOpen, openerRef]);

    const closeSearch = useCallback(() => {
        restoreFocus.current = true;
        onCloseMobileSearch();
    }, [onCloseMobileSearch]);

    function handleOpen() {
        // Focus within the tap so mobile browsers can show the software keyboard.
        flushSync(() => {
            setMobileSearchOpen(true);
            openSearch();
        });
        inputRef.current?.focus({ preventScroll: true });
    }

    function keepFocusInSearch(event) {
        if (!mobileSearchOpen || event.key !== "Tab") return;

        const focusable = Array.from(event.currentTarget.querySelectorAll("input:not(:disabled), button:not(:disabled), a[href]"))
            .filter((element) => element.getClientRects().length > 0);
        const first = focusable[0];
        const last = focusable.at(-1);
        const target = event.shiftKey ? first : last;

        if (target && document.activeElement === target) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
        }
    }

    return (
        <div
            className="site-header-search site-header-search-mobile"
            data-open={mobileSearchOpen}
            ref={mobileSearchRef}
            role={mobileSearchOpen ? "dialog" : undefined}
            aria-modal={mobileSearchOpen || undefined}
            aria-label={mobileSearchOpen ? "Pencarian anime" : undefined}
            onKeyDown={keepFocusInSearch}
        >
            {!mobileSearchOpen ? (
                <button
                    type="button"
                    ref={openerRef}
                    aria-label="Buka pencarian anime"
                    aria-expanded={false}
                    aria-haspopup="dialog"
                    onClick={handleOpen}
                    className="site-header-search-icon-button"
                >
                    <Search size={19} aria-hidden="true" />
                </button>
            ) : (
                <>
                    <form
                        role="search"
                        aria-label="Pencarian cepat"
                        className="site-header-search-field"
                        data-active="true"
                        onSubmit={(event) => { event.preventDefault(); onSubmit(); }}
                    >
                        {searchLoading
                            ? <LoaderCircle className="site-header-search-glyph motion-safe:animate-spin" size={18} aria-hidden="true" />
                            : <Search className="site-header-search-glyph" size={18} aria-hidden="true" />}
                        <input
                            ref={inputRef}
                            type="search"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === "Escape") {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    closeSearch();
                                    return;
                                }
                                onKeyDown(event);
                            }}
                            aria-label="Cari anime"
                            placeholder="Cari anime…"
                            autoComplete="off"
                            enterKeyHint="search"
                        />
                        {searchQuery.trim() && (
                            <button type="submit" className="site-header-search-submit" aria-label="Lihat hasil pencarian">
                                <ArrowRight size={17} aria-hidden="true" />
                            </button>
                        )}
                    </form>
                    <button
                        type="button"
                        aria-label="Tutup pencarian"
                        onClick={closeSearch}
                        className="site-header-search-icon-button site-header-search-close"
                    >
                        <X size={20} aria-hidden="true" />
                    </button>

                    {isSearchOpen && (
                        <SearchModal
                            results={searchResults}
                            query={searchQuery}
                            phase={searchPhase}
                            onClose={closeSearch}
                            anchorRef={mobileSearchRef}
                            onSubmit={onSubmit}
                            onRetry={onRetry}
                            onRequestLogin={onRequestLogin}
                            isMobile
                        />
                    )}
                </>
            )}
        </div>
    );
}
