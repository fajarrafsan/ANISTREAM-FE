import { SearchX } from "lucide-react";

export default function EmptyState() {
    return (
        <div className="search-status">
            <SearchX size={22} strokeWidth={1.6} aria-hidden="true" />
            <div>
                <strong>Anime tidak ditemukan</strong>
                <p>Periksa ejaan atau gunakan judul lain.</p>
            </div>
        </div>
    );
}
