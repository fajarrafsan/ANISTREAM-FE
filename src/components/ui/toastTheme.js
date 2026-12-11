import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";

export const toastTypes = {
    success: { Icon: CircleCheck, label: "Berhasil" },
    error: { Icon: CircleAlert, label: "Gagal" },
    warning: { Icon: TriangleAlert, label: "Perhatian" },
    info: { Icon: Info, label: "Informasi" },
};
