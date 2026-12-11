import { createContext, useContext, useCallback, useMemo, useRef, useState } from "react";
import ToastContainer from "../components/ui/ToastContainer";

const ToastContext = createContext(null);

function getText(value) {
    if (Array.isArray(value)) return value.map(getText).filter(Boolean).join(" ");
    const text = typeof value === "string" ? value : value?.message;
    return typeof text === "string" ? text.trim() : "";
}

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const [toastHost, setToastHost] = useState(null);
    const nextId = useRef(0);

    const removeToast = useCallback((id) => {
        setToasts((current) => current.filter((item) => item.id !== id));
    }, []);

    const addToast = useCallback((message, type = "success", duration = 3000, subMessage) => {
        const text = getText(message) || (type === "error" ? "Terjadi kesalahan." : "");
        if (!text) return;

        const toast = {
            id: ++nextId.current,
            type,
            message: text,
            subMessage: getText(subMessage),
            duration: Number.isFinite(duration) && duration >= 0 ? duration : 3000,
        };

        setToasts((current) => current.some((item) =>
            item.message === toast.message && item.type === toast.type && item.subMessage === toast.subMessage
        ) ? current : [...current, toast]);
    }, []);

    const actions = useMemo(() => ({ addToast, removeToast, setToastHost }), [addToast, removeToast]);

    return (
        <ToastContext.Provider value={actions}>
            {children}
            <ToastContainer toasts={toasts} onRemove={removeToast} host={toastHost} />
        </ToastContext.Provider>
    );
}

export function useToastContext() {
    const context = useContext(ToastContext);
    if (!context) throw new Error("useToastContext must be inside ToastProvider");
    return context;
}
