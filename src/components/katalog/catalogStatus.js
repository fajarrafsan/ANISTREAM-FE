export function getCatalogStatus(status) {
    const label = typeof status === "string" ? status.trim().toLowerCase() : "";
    if (["ongoing", "berjalan", "sedang tayang", "releasing"].includes(label)) return "Sedang tayang";
    if (["complete", "completed", "finished", "selesai", "tamat"].includes(label)) return "Tamat";
    return "";
}
