import { useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import Toast from "./Toast";
import { toastTypes } from "./toastTheme";
import "./toast.css";

const MAX_VISIBLE = 3;

function announce(toast) {
    const { label } = toastTypes[toast.type] ?? toastTypes.info;
    return [label + ".", toast.message, toast.subMessage].filter(Boolean).join(" ");
}

export default function ToastContainer({ toasts, onRemove, host }) {
    const [portal] = useState(() => document.createElement("div"));
    const [pageHidden, setPageHidden] = useState(() => document.hidden);
    const visible = toasts.slice(0, host ? 1 : MAX_VISIBLE);

    useLayoutEffect(() => {
        (host ?? document.body).append(portal);
        return () => portal.remove();
    }, [host, portal]);

    useEffect(() => {
        const update = () => setPageHidden(document.hidden);
        document.addEventListener("visibilitychange", update);
        return () => document.removeEventListener("visibilitychange", update);
    }, []);

    return createPortal(
        <>
            <div className="sr-only" role="status" aria-atomic="false" aria-relevant="additions">
                {visible.filter((item) => item.type !== "error").map((item) => <p key={item.id}>{announce(item)}</p>)}
            </div>
            <div className="sr-only" role="alert" aria-atomic="false" aria-relevant="additions">
                {visible.filter((item) => item.type === "error").map((item) => <p key={item.id}>{announce(item)}</p>)}
            </div>
            {visible.length > 0 && (
                <ul className="toast-stack" data-inside-dialog={Boolean(host)} role="list" aria-label="Notifikasi">
                    {visible.map((toast) => <Toast key={toast.id} toast={toast} onRemove={onRemove} pageHidden={pageHidden} />)}
                </ul>
            )}
        </>,
        portal,
    );
}
