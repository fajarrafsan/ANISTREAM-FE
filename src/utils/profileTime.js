const relativeTime = new Intl.RelativeTimeFormat("id-ID", { numeric: "auto" });
const dateFormat = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });

export function formatProfileTime(timestamp) {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    if (!Number.isFinite(date.getTime())) return "";

    const minutes = Math.floor(Math.max(0, Date.now() - date.getTime()) / 60_000);
    if (minutes < 1) return "Baru saja";
    if (minutes < 60) return relativeTime.format(-minutes, "minute");
    if (minutes < 1440) return relativeTime.format(-Math.floor(minutes / 60), "hour");
    if (minutes < 43200) return relativeTime.format(-Math.floor(minutes / 1440), "day");
    return dateFormat.format(date);
}
