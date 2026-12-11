import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { toastTypes } from "./toastTheme";

export default function Toast({ toast, onRemove, pageHidden }) {
    const { Icon } = toastTypes[toast.type] ?? toastTypes.info;
    const remaining = useRef(toast.duration);
    const previousFocus = useRef(null);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const paused = hovered || focused || pageHidden;

    useEffect(() => {
        if (paused) return;

        const start = performance.now();
        const timeout = window.setTimeout(() => onRemove(toast.id), remaining.current);
        return () => {
            window.clearTimeout(timeout);
            remaining.current = Math.max(0, remaining.current - (performance.now() - start));
        };
    }, [onRemove, paused, toast.id]);

    function dismiss(event) {
        if (event.currentTarget === document.activeElement && previousFocus.current?.isConnected) {
            previousFocus.current.focus({ preventScroll: true });
        }
        onRemove(toast.id);
    }

    return (
        <li
            className="toast-card"
            data-type={toast.type}
            data-paused={paused || undefined}
            style={{ "--toast-duration": `${toast.duration}ms` }}
            onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
            onPointerLeave={() => setHovered(false)}
            onFocus={(event) => {
                const from = event.relatedTarget;
                if (!(from instanceof Node) || !event.currentTarget.contains(from)) {
                    previousFocus.current = from instanceof HTMLElement ? from : null;
                }
                setFocused(true);
            }}
            onBlur={(event) => {
                if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setFocused(false);
            }}
        >
            <span className="toast-icon" aria-hidden="true"><Icon size={19} strokeWidth={1.85} /></span>
            <div className="toast-copy">
                <p className="toast-message">{toast.message}</p>
                {toast.subMessage && <p className="toast-detail">{toast.subMessage}</p>}
            </div>
            <button type="button" className="toast-close" aria-label="Tutup notifikasi" onClick={dismiss}>
                <X size={17} aria-hidden="true" />
            </button>
            <span className="toast-countdown" aria-hidden="true" />
        </li>
    );
}
