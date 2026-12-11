import { useLayoutEffect, useRef } from "react";
import { Check, ChevronDown, Grid2X2, List, RotateCcw, Search, X } from "lucide-react";
import "./catalog-controls.css";

function optionValue(option) {
    return typeof option === "string" ? option : option?.value ?? option?.genreId ?? option?.key ?? "";
}

function optionLabel(option) {
    return typeof option === "string" ? option : option?.label ?? option?.title ?? option?.name ?? optionValue(option);
}

function SelectControl({ label, value, onChange, options, emptyLabel, className = "" }) {
    return (
        <label className={`catalog-control-select ${className}`}>
            <span className="sr-only">{label}</span>
            <select value={value} onChange={(event) => onChange?.(event.target.value)} aria-label={label}>
                {emptyLabel && <option value="">{emptyLabel}</option>}
                {options.map((option) => {
                    const valueKey = optionValue(option);
                    return <option key={valueKey} value={valueKey}>{optionLabel(option)}</option>;
                })}
            </select>
            <ChevronDown size={15} strokeWidth={1.8} aria-hidden="true" />
        </label>
    );
}

export default function CatalogControlDeck({
    tabs = [],
    activeTab,
    onTabChange,
    selectedGenre = "",
    setSelectedGenre,
    activeStatus = "",
    setActiveStatus,
    appliedStatus = "",
    genreId = "",
    onApply,
    onReset,
    genreOptions = [],
    statusOptions = [],
    order = "",
    onOrderChange,
    orderOptions = [],
    showFilters = true,
    searchQuery = "",
    onSearchChange,
    viewMode = "grid",
    onViewModeChange,
    showView = true,
    resultLabel = "",
}) {
    const tabsRef = useRef(null);
    const activeTabRef = useRef(null);
    const filtersChanged = showFilters
        && (selectedGenre !== genreId || activeStatus !== appliedStatus);
    const hasActiveControls = Boolean(
        searchQuery || genreId || appliedStatus || selectedGenre || activeStatus
        || (orderOptions.length && order !== optionValue(orderOptions[0])),
    );

    useLayoutEffect(() => {
        const rail = tabsRef.current;
        const selected = activeTabRef.current?.getBoundingClientRect();
        if (!rail || !selected) return;
        const { left, right } = rail.getBoundingClientRect();
        if (selected.left < left) rail.scrollLeft += selected.left - left;
        else if (selected.right > right) rail.scrollLeft += selected.right - right;
    }, [activeTab]);

    return (
        <section className="catalog-control-deck" aria-label="Kontrol katalog">
            <nav className="catalog-category-tabs" aria-label="Kategori katalog" ref={tabsRef}>
                {tabs.map((tab) => {
                    const selected = activeTab === tab.key;
                    return (
                        <button
                            key={tab.key}
                            ref={selected ? activeTabRef : undefined}
                            type="button"
                            className="catalog-category-tab"
                            aria-current={selected ? "page" : undefined}
                            onClick={() => onTabChange?.(tab.key)}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </nav>

            <div className="catalog-toolbar">
                <div className="catalog-control-search" role="search" aria-label="Filter judul di katalog">
                    <Search size={17} strokeWidth={1.8} aria-hidden="true" />
                    <input
                        type="search"
                        value={searchQuery}
                        onChange={(event) => onSearchChange?.(event.target.value)}
                        placeholder={activeTab === "all" ? "Cari di indeks A–Z" : "Cari di halaman ini"}
                        aria-label="Cari judul anime"
                        autoComplete="off"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            className="catalog-search-clear"
                            aria-label="Hapus pencarian"
                            onClick={() => onSearchChange?.("")}
                        >
                            <X size={16} strokeWidth={1.8} aria-hidden="true" />
                        </button>
                    )}
                </div>

                {showFilters && (
                    <>
                        <SelectControl
                            label="Genre"
                            value={selectedGenre}
                            onChange={setSelectedGenre}
                            options={genreOptions}
                            emptyLabel="Semua genre"
                            className="catalog-genre-control"
                        />
                        <SelectControl
                            label="Status"
                            value={activeStatus}
                            onChange={setActiveStatus}
                            options={statusOptions}
                            emptyLabel="Semua status"
                            className="catalog-status-control"
                        />
                    </>
                )}

                {orderOptions.length > 0 && (
                    <SelectControl
                        label="Urutkan"
                        value={order}
                        onChange={onOrderChange}
                        options={orderOptions}
                        className="catalog-order-control"
                    />
                )}

                <div className="catalog-toolbar-actions">
                    {showFilters && (
                        <button
                            type="button"
                            className="catalog-apply-button"
                            disabled={!filtersChanged}
                            aria-label="Terapkan filter"
                            onClick={onApply}
                        >
                            <Check size={15} strokeWidth={2} aria-hidden="true" />
                            <span>Terapkan</span>
                        </button>
                    )}

                    {showFilters && (
                        <button
                            type="button"
                            className="catalog-reset-button"
                            disabled={!hasActiveControls}
                            aria-label="Reset filter"
                            title="Reset filter"
                            onClick={onReset}
                        >
                            <RotateCcw size={16} strokeWidth={1.8} aria-hidden="true" />
                        </button>
                    )}

                    {showView && (
                        <div className="catalog-view-switch" role="group" aria-label="Mode tampilan">
                            <button
                                type="button"
                                aria-label="Tampilan grid"
                                aria-pressed={viewMode === "grid"}
                                onClick={() => onViewModeChange?.("grid")}
                            >
                                <Grid2X2 size={16} strokeWidth={1.8} aria-hidden="true" />
                            </button>
                            <button
                                type="button"
                                aria-label="Tampilan list"
                                aria-pressed={viewMode === "list"}
                                onClick={() => onViewModeChange?.("list")}
                            >
                                <List size={17} strokeWidth={1.8} aria-hidden="true" />
                            </button>
                        </div>
                    )}
                </div>

                {resultLabel && (
                    <p className="catalog-result-label" aria-live="polite">{resultLabel}</p>
                )}
            </div>
        </section>
    );
}
