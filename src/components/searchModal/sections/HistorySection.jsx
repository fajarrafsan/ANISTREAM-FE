import { History, LoaderCircle, Trash2, X } from "lucide-react";
import AnimeItem from "../components/AnimeItem";

export default function HistorySection({
    history,
    historyLoading,
    onSelectHistory,
    onDeleteOne,
    onDeleteAll,
    onRestoreFocus,
}) {
    const itemCount = history.length;

    function handleDeleteOne(event, id) {
        const button = event.currentTarget;
        if (document.activeElement === button) {
            const row = button.closest("li");
            const adjacent = row.nextElementSibling ?? row.previousElementSibling;
            const next = adjacent?.querySelector(".search-remove-action");
            if (next) next.focus({ preventScroll: true });
            else onRestoreFocus();
        }
        onDeleteOne(id);
    }

    return (
        <section className="search-section" aria-labelledby="search-history-title">
            <header className="search-section-head">
                <div className="search-section-heading">
                    <History size={15} strokeWidth={1.8} aria-hidden="true" />
                    <h2 id="search-history-title">Riwayat</h2>
                    {!historyLoading && <span>{itemCount}</span>}
                </div>

                {!historyLoading && itemCount > 0 && (
                    <button
                        type="button"
                        className="search-text-action"
                        onClick={(event) => {
                            if (document.activeElement === event.currentTarget) onRestoreFocus();
                            onDeleteAll();
                        }}
                    >
                        <Trash2 size={14} strokeWidth={1.8} aria-hidden="true" />
                        Hapus semua
                    </button>
                )}
            </header>

            {historyLoading && (
                <div className="search-compact-state" role="status" aria-live="polite">
                    <LoaderCircle className="search-spin" size={20} strokeWidth={1.7} aria-hidden="true" />
                    <div>
                        <strong>Memuat riwayat…</strong>
                    </div>
                </div>
            )}

            {!historyLoading && itemCount === 0 && (
                <div className="search-compact-state">
                    <History size={20} strokeWidth={1.6} aria-hidden="true" />
                    <div>
                        <strong>Belum ada riwayat</strong>
                        <p>Anime yang kamu buka dari saran pencarian akan tampil di sini.</p>
                    </div>
                </div>
            )}

            {!historyLoading && itemCount > 0 && (
                <ul className="search-list" aria-label="Riwayat pencarian">
                    {history.map((item, index) => {
                        const title = item.title || "Judul tidak tersedia";
                        return (
                            <li key={item.id ?? item.animeId ?? `${title}-${index}`} className="search-history-row">
                                <AnimeItem anime={item} keyword={item.keyword ?? ""} onClick={() => onSelectHistory(item)} />
                                {item.id != null && (
                                    <button
                                        type="button"
                                        className="search-remove-action"
                                        aria-label={`Hapus ${title} dari riwayat`}
                                        title="Hapus dari riwayat"
                                        onClick={(event) => handleDeleteOne(event, item.id)}
                                    >
                                        <X size={16} strokeWidth={1.8} aria-hidden="true" />
                                    </button>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}
