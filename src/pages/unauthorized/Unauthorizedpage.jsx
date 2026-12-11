
import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "../../components/brand/BrandLogo";
import { useAuth } from "../../context/AuthContext";
import { useAuthModalActions } from "../../context/AuthModalContext";
import "./access-denied.css";

function getDestination(from) {
    if (typeof from?.pathname !== "string" || !/^\/(?!\/)[^\\?#\s]*$/.test(from.pathname)) return null;

    return {
        pathname: from.pathname,
        search: typeof from.search === "string" && from.search.startsWith("?") ? from.search : "",
        hash: typeof from.hash === "string" && from.hash.startsWith("#") ? from.hash : "",
    };
}

export default function UnauthorizedPage() {
    const { state } = useLocation();
    const navigate = useNavigate();
    const { isLoggedIn, isLoading } = useAuth();
    const { openModal } = useAuthModalActions();
    const title = useRef(null);
    const destination = getDestination(state?.from);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
        title.current?.focus({ preventScroll: true });
    }, []);

    function signIn() {
        openModal({ redirectAction: () => navigate(destination ?? "/", { replace: true }) });
    }

    let description = "Masuk ke akun Rafsanime untuk membuka fitur yang memerlukan akun.";
    if (isLoading) {
        description = "Sedang memeriksa sesi akunmu.";
    } else if (isLoggedIn) {
        description = destination ? "Sesi akunmu sudah aktif. Kamu bisa melanjutkan ke halaman yang tadi dibuka."
            : "Halaman ini tidak tersedia untuk akun yang sedang digunakan.";
    } else if (destination) {
        description = "Masuk ke akun Rafsanime untuk membuka halaman ini.";
    }

    return (
        <div className="access-denied-page">
            <header className="access-denied-masthead">
                <div className="access-denied-shell">
                    <Link to="/" replace className="access-denied-brand" aria-label="Rafsanime, ke beranda">
                        <BrandLogo />
                    </Link>
                </div>
            </header>

            <div className="access-denied-layout access-denied-shell">
                <section className="access-denied-copy" aria-labelledby="access-denied-title">
                    <h1 id="access-denied-title" ref={title} tabIndex={-1}>Akses ditolak</h1>
                    <p role={isLoading ? "status" : undefined}>{description}</p>
                    <div className="access-denied-actions">
                        {!isLoggedIn && (
                            <button type="button" className="access-denied-primary" onClick={signIn} disabled={isLoading} aria-haspopup="dialog">
                                Masuk <ArrowRight size={17} aria-hidden="true" />
                            </button>
                        )}
                        {isLoggedIn && destination && (
                            <Link to={destination} replace className="access-denied-primary">
                                Lanjutkan <ArrowRight size={17} aria-hidden="true" />
                            </Link>
                        )}
                        <Link to="/" replace className="access-denied-home">
                            <ArrowLeft size={17} aria-hidden="true" /> Ke beranda
                        </Link>
                    </div>
                </section>

                <div className="access-denied-frame" aria-hidden="true">
                    <div className="access-denied-screen">
                        <span className="access-denied-lock"><LockKeyhole strokeWidth={1.65} /></span>
                    </div>
                </div>
            </div>
        </div>
    );
}
