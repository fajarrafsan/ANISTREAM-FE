import { useState } from "react";
import { CircleAlert } from "lucide-react";
import { useGoogleLogin as useGooglePopup, useGoogleOAuth } from "@react-oauth/google";
import useGoogleLogin from "../../../hooks/useGoogleLogin";
import "../../../styles/authModal/AuthSocial.css";

export default function SocialLogin({ onSuccess }) {
    const { googleLogin, loading } = useGoogleLogin();
    const { scriptLoadedSuccessfully } = useGoogleOAuth();
    const [errorMessage, setErrorMessage] = useState("");

    const openGooglePopup = useGooglePopup({
        flow: "implicit",
        onSuccess: async (credentialResponse) => {
            try {
                const result = await googleLogin(credentialResponse.access_token);
                const payload = result?.data ?? result;
                const user = payload?.user;

                if (!user) throw new Error("Data akun Google tidak tersedia.");

                onSuccess(user);
            } catch (err) {
                const detail = err.response?.data?.errors ?? err.response?.data?.message;
                setErrorMessage(typeof detail === "string" ? detail : "Belum bisa masuk dengan Google. Coba lagi.");
            }
        },
        onError: () => setErrorMessage("Belum bisa masuk dengan Google. Coba lagi."),
        onNonOAuthError: ({ type }) => {
            if (type !== "popup_closed") setErrorMessage("Jendela masuk Google gagal dibuka. Coba lagi.");
        },
    });

    function continueWithGoogle() {
        if (!scriptLoadedSuccessfully) {
            setErrorMessage("Google belum bisa dimuat. Coba lagi.");
            return;
        }
        setErrorMessage("");
        openGooglePopup();
    }

    return (
        <section className="auth-social" aria-label="Pilihan masuk lainnya">
            <div className="auth-social-divider" aria-hidden="true">
                <span>atau</span>
            </div>

            <button
                type="button"
                className="auth-social-google"
                onClick={continueWithGoogle}
                disabled={loading}
                aria-busy={loading}
            >
                <span className="auth-social-google-icon" aria-hidden="true">
                    {loading ? <span className="auth-social-spinner" /> : <GoogleIcon />}
                </span>
                <span>{loading ? "Menghubungkan…" : "Lanjutkan dengan Google"}</span>
            </button>

            {errorMessage && (
                <p role="alert" className="auth-social-error">
                    <CircleAlert size={16} strokeWidth={1.8} aria-hidden="true" />
                    <span>{errorMessage}</span>
                </p>
            )}
        </section>
    );
}

function GoogleIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
    );
}
