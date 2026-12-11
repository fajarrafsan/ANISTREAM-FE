import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CircleCheck, Eye, EyeOff, LoaderCircle } from "lucide-react";
import usePassword from "../../../../hooks/usePassword";
import useAuthForm from "./useAuthForm";
import AuthFormField from "./AuthFormField";
import AuthFormError from "./AuthFormError";
import "../../../../styles/authModal/AuthForm.css";

function PasswordToggle({ visible, label = "kata sandi", onClick }) {
    const Icon = visible ? EyeOff : Eye;
    return (
        <button
            type="button"
            className="auth-form-icon-action"
            onClick={onClick}
            aria-label={`${visible ? "Sembunyikan" : "Tampilkan"} ${label}`}
        >
            <Icon size={17} aria-hidden="true" />
        </button>
    );
}

export default function AuthForm({ activeTab, onSuccess, onRegistered, initialEmail, emailRef }) {
    const isLogin = activeTab === "login";
    const {
        fields,
        errors,
        loading,
        currentError,
        isErrorVisible,
        showPassword,
        showConfirm,
        setField,
        setShowPassword,
        setShowConfirm,
        setIsErrorVisible,
        handleSubmit,
    } = useAuthForm(activeTab, onSuccess, onRegistered, initialEmail);

    const [forgotMode, setForgotMode] = useState(false);
    const [forgotEmail, setForgotEmail] = useState("");
    const [forgotSent, setForgotSent] = useState(false);
    const [forgotError, setForgotError] = useState("");
    const forgotInputRef = useRef(null);
    const forgotTriggerRef = useRef(null);
    const returnFocusRef = useRef(false);
    const { loading: forgotLoading, forgotPassword } = usePassword();

    useEffect(() => {
        if (forgotMode) {
            forgotInputRef.current?.focus({ preventScroll: true });
        } else if (returnFocusRef.current) {
            returnFocusRef.current = false;
            forgotTriggerRef.current?.focus({ preventScroll: true });
        }
    }, [forgotMode]);

    function openReset() {
        setForgotEmail(fields.email ?? "");
        setForgotError("");
        setForgotSent(false);
        setForgotMode(true);
    }

    function closeReset() {
        returnFocusRef.current = true;
        setForgotMode(false);
    }

    const handleForgotSubmit = async (event) => {
        event.preventDefault();
        if (!forgotEmail.trim() || forgotLoading) return;
        if (!forgotInputRef.current?.validity.valid) {
            setForgotError("Format email tidak valid.");
            forgotInputRef.current?.focus();
            return;
        }
        setForgotError("");
        const result = await forgotPassword(forgotEmail.trim());
        if (result.ok) setForgotSent(true);
        else setForgotError(result.error);
    };

    if (forgotMode) {
        return (
            <form id="auth-form-panel" role="tabpanel" aria-labelledby="auth-login-tab" className="auth-form auth-form-reset" onSubmit={handleForgotSubmit} noValidate>
                <button className="auth-form-back" type="button" onClick={closeReset}>
                    <ArrowLeft size={16} aria-hidden="true" />
                    Kembali ke masuk
                </button>

                {forgotSent ? (
                    <div className="auth-form-notice auth-form-reset-success" role="status">
                        <CircleCheck size={18} aria-hidden="true" />
                        <div>
                            <strong>Periksa emailmu</strong>
                            <p>Jika email terdaftar, tautan reset sudah dikirim. Periksa kotak masuk dan folder spam.</p>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="auth-form-reset-copy">
                            <h2>Atur ulang kata sandi</h2>
                            <p>Masukkan email akunmu untuk mendapatkan tautan reset.</p>
                        </div>
                        <AuthFormField
                            label="Email"
                            inputRef={forgotInputRef}
                            value={forgotEmail}
                            onChange={(event) => {
                                setForgotEmail(event.target.value);
                                setForgotError("");
                            }}
                            placeholder="nama@email.com"
                            id="forgot-email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            inputMode="email"
                        />
                        <AuthFormError error={forgotError} isVisible onClose={() => setForgotError("")} />
                        <button className="auth-form-submit" type="submit" disabled={forgotLoading || !forgotEmail.trim()}>
                            {forgotLoading && <LoaderCircle className="auth-form-spinner" size={16} aria-hidden="true" />}
                            <span>{forgotLoading ? "Mengirim…" : "Kirim tautan reset"}</span>
                        </button>
                    </>
                )}
            </form>
        );
    }

    return (
        <form
            id="auth-form-panel"
            role="tabpanel"
            aria-labelledby={`auth-${activeTab}-tab`}
            className="auth-form"
            onSubmit={handleSubmit}
            noValidate
        >
            <div className="auth-form-fields">
                {!isLogin && (
                    <AuthFormField
                        label="Username"
                        value={fields.username}
                        onChange={setField("username")}
                        id="register-username"
                        name="username"
                        autoComplete="username"
                        error={errors.username}
                    />
                )}

                <AuthFormField
                    label="Email"
                    inputRef={isLogin ? emailRef : undefined}
                    value={fields.email}
                    onChange={setField("email")}
                    placeholder="nama@email.com"
                    id={isLogin ? "login-identifier" : "register-email"}
                    name="email"
                    type="email"
                    autoComplete={isLogin ? "username" : "email"}
                    inputMode="email"
                    error={errors.email}
                />

                <AuthFormField
                    label="Kata Sandi"
                    type={showPassword ? "text" : "password"}
                    value={fields.password}
                    onChange={setField("password")}
                    id={isLogin ? "login-password" : "register-password"}
                    name="password"
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    error={errors.password}
                    extraLabel={isLogin && (
                        <button ref={forgotTriggerRef} className="auth-form-link" type="button" onClick={openReset}>
                            Lupa kata sandi?
                        </button>
                    )}
                    right={<PasswordToggle visible={showPassword} onClick={() => setShowPassword(!showPassword)} />}
                />

                {!isLogin && (
                    <AuthFormField
                        label="Konfirmasi Kata Sandi"
                        type={showConfirm ? "text" : "password"}
                        value={fields.confirmPassword}
                        onChange={setField("confirmPassword")}
                        id="register-confirm-password"
                        name="confirmPassword"
                        autoComplete="new-password"
                        error={errors.confirmPassword}
                        right={<PasswordToggle visible={showConfirm} label="konfirmasi kata sandi" onClick={() => setShowConfirm(!showConfirm)} />}
                    />
                )}
            </div>

            <AuthFormError error={currentError} isVisible={isErrorVisible} onClose={() => setIsErrorVisible(false)} />
            <button className="auth-form-submit" type="submit" disabled={loading}>
                {loading && <LoaderCircle className="auth-form-spinner" size={16} aria-hidden="true" />}
                <span>{isLogin ? (loading ? "Masuk…" : "Masuk") : (loading ? "Mendaftar…" : "Daftar")}</span>
            </button>
        </form>
    );
}
