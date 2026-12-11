import { CircleAlert, X } from "lucide-react";

export default function AuthFormError({ error, isVisible, onClose }) {
    if (!error || !isVisible) return null;
    const message = typeof error === "string" ? error : String(error?.message || "Terjadi kesalahan. Coba lagi.");

    return (
        <div className="auth-form-notice auth-form-error">
            <CircleAlert size={17} aria-hidden="true" />
            <p role="alert">{message}</p>
            <button type="button" className="auth-form-icon-action" onClick={onClose} aria-label="Tutup pesan kesalahan">
                <X size={16} aria-hidden="true" />
            </button>
        </div>
    );
}
