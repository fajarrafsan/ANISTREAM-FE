import { LoaderCircle } from "lucide-react";

export default function LoadingState() {
    return (
        <div className="search-status" role="status" aria-live="polite">
            <LoaderCircle className="search-spin" size={22} strokeWidth={1.7} aria-hidden="true" />
            <strong>Mencari anime…</strong>
        </div>
    );
}
