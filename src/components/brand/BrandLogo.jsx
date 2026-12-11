import "./BrandLogo.css";

export default function BrandLogo({ reversed = false }) {
    return (
        <span className={reversed ? "rafs-logo rafs-logo-reversed" : "rafs-logo"}>
            <span className="rafs-logo-mark" aria-hidden="true" />
            <span className="rafs-logo-wordmark">Rafsanime</span>
        </span>
    );
}
