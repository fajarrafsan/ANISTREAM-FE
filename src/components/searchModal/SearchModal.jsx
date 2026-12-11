import { useRef, useEffect } from "react";
import { ArrowRight, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import useSearchHistory from "../../hooks/useSearchHistory";
import LoadingState from "./sections/LoadingState";
import ErrorState from "./sections/ErrorState";
import EmptyState from "./sections/EmptyState";
import HistorySection from "./sections/HistorySection";
import ResultsSection from "./sections/ResultsSection";
import "./search-modal.css";

export default function SearchModal({
    results,
    phase,
    query,
    onClose,
    anchorRef,
    onSubmit,
    onRetry,
    onRequestLogin,
    isMobile = false,
}) {
    const modalRef = useRef(null);
    const navigate = useNavigate();
    const { isLoggedIn, isLoading: authLoading } = useAuth();
    const { history, historyLoading, saveHistory, deleteOne, deleteAll } =
        useSearchHistory();

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape" && !e.defaultPrevented) {
                e.preventDefault();
                onClose();
            }
        };

        const handlePointerDown = (e) => {
            const insideModal = modalRef.current?.contains(e.target);
            const insideAnchor = anchorRef?.current?.contains(e.target);
            if (!insideModal && !insideAnchor) {
                onClose();
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("pointerdown", handlePointerDown, true);

        const previousOverflow = document.body.style.overflow;
        if (isMobile) {
            document.body.style.overflow = "hidden";
        }

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("pointerdown", handlePointerDown, true);
            if (isMobile) {
                document.body.style.overflow = previousOverflow;
            }
        };
    }, [onClose, anchorRef, isMobile]);

    const keyword = query.trim();

    function focusSearchInput() {
        anchorRef.current?.querySelector('input[type="search"]')?.focus({ preventScroll: true });
    }

    const handleSelectAnime = (anime) => {
        if (!anime?.animeId) return;
        saveHistory({
            keyword,
            animeId: anime.animeId,
            title: anime.title,
            poster: anime.poster ?? null,
            type: anime.type ?? null,
        });
        handleSelectHistory(anime);
    };

    const handleSelectHistory = (item) => {
        if (!item?.animeId) return;
        onClose();
        navigate(`/anime/detail/${encodeURIComponent(item.animeId)}`);
    };

    function renderBody() {
        if (authLoading) return <p className="search-panel-note" role="status">Memuat sesi…</p>;
        if (!isLoggedIn) {
            return (
                <div className="search-panel-guest">
                    <div>
                        <h2>Cari anime</h2>
                        <p>Masuk untuk mencari anime dan melihat riwayat.</p>
                    </div>
                    <button type="button" className="search-panel-login" onClick={onRequestLogin}>Masuk</button>
                </div>
            );
        }
        if (!keyword) {
            return (
                <HistorySection
                    history={history}
                    historyLoading={historyLoading}
                    onSelectHistory={handleSelectHistory}
                    onDeleteOne={deleteOne}
                    onDeleteAll={deleteAll}
                    onRestoreFocus={focusSearchInput}
                />
            );
        }
        if (keyword.length < 2) return <p className="search-panel-note" role="status">Ketik minimal 2 karakter untuk melihat saran.</p>;
        if (phase === "error") {
            return <ErrorState onRetry={() => {
                focusSearchInput();
                onRetry();
            }} />;
        }
        if (phase !== "results") return <LoadingState />;
        if (!results.length) return <EmptyState />;
        return <ResultsSection results={results} query={keyword} onSelectAnime={handleSelectAnime} />;
    }

    const showFullResults = isLoggedIn && Boolean(keyword) && !authLoading;

    return (
        <>
            {isMobile && (
                <div
                    className="site-header-search-backdrop"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            <div
                ref={modalRef}
                role={isMobile ? undefined : "dialog"}
                aria-label={isMobile ? undefined : "Pencarian anime"}
                className="site-header-search-popup"
                data-mobile={isMobile}
            >
                <div className="search-panel-body">{renderBody()}</div>
                {!isMobile && (
                    <button type="button" className="search-panel-close" aria-label="Tutup pencarian" onClick={onClose}>
                        <X size={16} aria-hidden="true" />
                    </button>
                )}
                {showFullResults && (
                    <div className="search-panel-footer">
                        <button type="button" onClick={onSubmit}>
                            Lihat semua hasil <ArrowRight size={16} aria-hidden="true" />
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}
