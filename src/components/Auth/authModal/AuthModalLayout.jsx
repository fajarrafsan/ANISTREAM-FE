import { useLayoutEffect, useRef } from "react";
import { X } from "lucide-react";
import { createPortal } from "react-dom";
import BrandLogo from "../../brand/BrandLogo";
import { useToastContext } from "../../../context/ToastContext";

const focusableSelector = "button:not(:disabled), input:not(:disabled), a[href], [tabindex]";

export default function AuthModalLayout({ onClose, children }) {
    const { setToastHost } = useToastContext();
    const dialogRef = useRef(null);
    const closeRef = useRef(null);
    const startedOnBackdrop = useRef(false);

    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        const trigger = document.activeElement;
        const overflow = document.body.style.overflow;
        const viewport = window.visualViewport;

        function fitViewport() {
            dialog.style.setProperty("--auth-viewport-height", `${viewport.height}px`);
            dialog.style.setProperty("--auth-viewport-top", `${viewport.offsetTop}px`);
        }

        if (viewport) {
            fitViewport();
            viewport.addEventListener("resize", fitViewport);
            viewport.addEventListener("scroll", fitViewport);
        }

        document.body.style.overflow = "hidden";
        dialog.showModal();
        const initialFocus = window.matchMedia("(pointer: coarse)").matches
            ? closeRef.current
            : dialog.querySelector("input:not(:disabled)") ?? closeRef.current;
        initialFocus?.focus({ preventScroll: true });

        return () => {
            viewport?.removeEventListener("resize", fitViewport);
            viewport?.removeEventListener("scroll", fitViewport);
            dialog.close();
            document.body.style.overflow = overflow;
            if (trigger?.isConnected) trigger.focus?.({ preventScroll: true });
        };
    }, []);

    function keepFocus(event) {
        if (event.key !== "Tab" || event.defaultPrevented) return;
        const elements = [...event.currentTarget.querySelectorAll(focusableSelector)]
            .filter((item) => item.tabIndex >= 0 && item.getClientRects().length);
        const first = elements[0];
        const last = elements.at(-1);

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
        }
    }

    return createPortal(
        <dialog
            ref={dialogRef}
            className="aml-root"
            aria-labelledby="auth-modal-title"
            onCancel={(event) => { event.preventDefault(); onClose(); }}
            onKeyDown={keepFocus}
            onPointerDown={(event) => { startedOnBackdrop.current = event.target === event.currentTarget; }}
            onClick={(event) => {
                if (startedOnBackdrop.current && event.target === event.currentTarget) onClose();
            }}
        >
            <div className="aml-dialog">
                <header className="aml-masthead">
                    <BrandLogo />
                    <button type="button" ref={closeRef} className="aml-close" onClick={onClose} aria-label="Tutup modal autentikasi">
                        <X size={19} aria-hidden="true" />
                    </button>
                </header>
                <div className="aml-content">
                    <div ref={setToastHost} />
                    {children}
                </div>
            </div>
        </dialog>,
        document.body,
    );
}
