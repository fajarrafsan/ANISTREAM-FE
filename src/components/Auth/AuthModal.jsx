import { useLayoutEffect, useRef, useState } from "react";
import { CircleCheck } from "lucide-react";
import AuthModalLayout from "./authModal/AuthModalLayout";
import AuthModalTabs from "./authModal/AuthModalTabs";
import AuthForm from "./authModal/authForm/AuthForm";
import SocialLogin from "./authModal/SocialLogin";
import { useAuthModal } from "../../context/AuthModalContext";
import { useAuth } from "../../context/AuthContext";
import useToast from "../../hooks/useToast";

function AuthModalSession({ defaultMode, closeModal, getRedirectAction }) {
    const { login } = useAuth();
    const toast = useToast();
    const [activeTab, setActiveTab] = useState(defaultMode === "register" ? "register" : "login");
    const [registeredEmail, setRegisteredEmail] = useState("");
    const emailRef = useRef(null);
    const isActive = useRef(true);

    useLayoutEffect(() => {
        isActive.current = true;
        return () => { isActive.current = false; };
    }, []);

    useLayoutEffect(() => {
        if (registeredEmail) emailRef.current?.focus();
    }, [registeredEmail]);

    function changeMode(mode) {
        if (mode === activeTab) return;
        setRegisteredEmail("");
        setActiveTab(mode);
    }

    function handleRegistered(email) {
        setRegisteredEmail(email);
        setActiveTab("login");
    }

    function handleSuccess(userData) {
        if (!isActive.current) return;
        isActive.current = false;
        const redirectAction = getRedirectAction();
        login(userData);
        closeModal();
        toast.success("Berhasil masuk.", 2500);
        redirectAction?.();
    }

    return (
        <AuthModalLayout onClose={closeModal}>
            <h2 id="auth-modal-title" className="sr-only">
                {activeTab === "login" ? "Masuk ke Rafsanime" : "Daftar akun Rafsanime"}
            </h2>
            <AuthModalTabs activeTab={activeTab} onChange={changeMode} />
            {registeredEmail && (
                <p className="aml-registration-status" role="status">
                    <CircleCheck size={17} aria-hidden="true" /> Akun berhasil dibuat. Silakan masuk.
                </p>
            )}
            <AuthForm
                key={activeTab}
                activeTab={activeTab}
                onSuccess={handleSuccess}
                onRegistered={handleRegistered}
                initialEmail={registeredEmail}
                emailRef={emailRef}
            />
            <SocialLogin onSuccess={handleSuccess} />
        </AuthModalLayout>
    );
}

export default function AuthModal() {
    const { isOpen, closeModal, getRedirectAction, defaultMode } = useAuthModal();

    return isOpen ? (
        <AuthModalSession
            key={defaultMode}
            defaultMode={defaultMode}
            closeModal={closeModal}
            getRedirectAction={getRedirectAction}
        />
    ) : null;
}
