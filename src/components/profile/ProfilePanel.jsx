import { useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, ImageOff, Search, X } from "lucide-react";
import { formatProfileTime } from "../../utils/profileTime";

export function ProfilePanel({ id, title, loading, onViewAll, viewAllLabel, children }) {
    return (
        <section className="profile-panel" aria-labelledby={id} aria-busy={loading || undefined}>
            <div className="profile-panel-head">
                <h2 id={id}>{title}</h2>
                {onViewAll && (
                    <button type="button" className="profile-text-button" onClick={onViewAll} aria-label={viewAllLabel ?? `Lihat semua ${title.toLocaleLowerCase("id-ID")}`}>
                        Lihat semua <ArrowRight size={15} aria-hidden="true" />
                    </button>
                )}
            </div>
            {children}
        </section>
    );
}

export function ProfileEmpty({ icon: Icon, title, children }) {
    return (
        <div className="profile-empty">
            <span className="profile-icon-tile"><Icon size={19} aria-hidden="true" /></span>
            <div>
                <p>{title}</p>
                {children && <div>{children}</div>}
            </div>
        </div>
    );
}

export function ProfileCollectionSearch({ label, placeholder, value, onChange, count }) {
    return (
        <div className="profile-collection-controls">
            <div className="profile-collection-search" role="search" aria-label={label}>
                <Search size={17} strokeWidth={1.8} aria-hidden="true" />
                <input type="search" aria-label={label} placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} autoComplete="off" />
                {value && (
                    <button type="button" aria-label="Kosongkan pencarian" onClick={() => onChange("")}>
                        <X size={16} aria-hidden="true" />
                    </button>
                )}
            </div>
            <p role="status" className="profile-panel-count">{count}</p>
        </div>
    );
}

export function ProfilePagination({ page, total, onChange, label }) {
    if (total <= 1) return null;

    return (
        <nav className="profile-pagination" aria-label={`Halaman ${label}`}>
            <button type="button" className="profile-icon-button" aria-label="Halaman sebelumnya" disabled={page === 1} onClick={() => onChange(page - 1)}>
                <ChevronLeft size={17} aria-hidden="true" />
            </button>
            <span aria-live="polite">Halaman {page} dari {total}</span>
            <button type="button" className="profile-icon-button" aria-label="Halaman berikutnya" disabled={page === total} onClick={() => onChange(page + 1)}>
                <ChevronRight size={17} aria-hidden="true" />
            </button>
        </nav>
    );
}

export function ProfileImage({ src }) {
    const [failedSource, setFailedSource] = useState(null);
    return src && src !== failedSource
        ? <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFailedSource(src)} />
        : <ImageOff size={22} aria-hidden="true" />;
}

export function ProfileTime({ timestamp, className }) {
    const label = formatProfileTime(timestamp);
    if (!label) return null;
    return <time dateTime={new Date(timestamp).toISOString()} className={className}>{label}</time>;
}
