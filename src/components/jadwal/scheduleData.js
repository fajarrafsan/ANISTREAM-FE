export const scheduleDays = [
    { key: "MON", name: "Senin", short: "Sen", english: "Monday" },
    { key: "TUE", name: "Selasa", short: "Sel", english: "Tuesday" },
    { key: "WED", name: "Rabu", short: "Rab", english: "Wednesday" },
    { key: "THU", name: "Kamis", short: "Kam", english: "Thursday" },
    { key: "FRI", name: "Jumat", short: "Jum", english: "Friday" },
    { key: "SAT", name: "Sabtu", short: "Sab", english: "Saturday" },
    { key: "SUN", name: "Minggu", short: "Min", english: "Sunday" },
];

const dayAliases = new Map(scheduleDays.flatMap(({ key, name, english }) => (
    [key, name, english].map((alias) => [alias.toLowerCase(), key])
)));
dayAliases.set("jumaat", "FRI");
dayAliases.set("jum'at", "FRI");

function parseEstimation(value, now) {
    if (typeof value !== "string") return { time: null, airsAt: null };
    const input = value.trim();
    const clock = input.match(/^([01]?\d|2[0-3])[:.]([0-5]\d)$/);
    if (clock) return { time: `${clock[1].padStart(2, "0")}:${clock[2]}`, airsAt: null };

    const duration = input.match(/^(?:(\d+)\s*d\s*)?(?:(\d+)\s*h\s*)?(?:(\d+)\s*m\s*)?(?:(\d+)\s*s)?$/i);
    if (!duration || !input) return { time: null, airsAt: null };

    const [, days = 0, hours = 0, minutes = 0, seconds = 0] = duration;
    const remaining = days * 86400 + hours * 3600 + minutes * 60 + Number(seconds);
    const airsAt = now + remaining * 1000;
    return { time: null, airsAt: Number.isSafeInteger(airsAt) ? airsAt : null };
}

export function normalizeSchedule(payload, loadedAt) {
    const schedule = {};

    for (const [day, entries] of Object.entries(payload)) {
        const key = dayAliases.get(day.trim().toLowerCase());
        if (!key || !Array.isArray(entries)) continue;

        schedule[key] ??= [];
        for (const anime of entries) {
            if (typeof anime?.title !== "string" || !anime.title.trim()) continue;
            const genres = typeof anime.genres === "string" ? anime.genres.split(",") : anime.genres;
            schedule[key].push({
                ...anime,
                genres: Array.isArray(genres) ? genres.filter((genre) => typeof genre === "string" && genre.trim()).map((genre) => genre.trim()) : [],
                ...parseEstimation(anime.estimation, loadedAt),
            });
        }
    }

    for (const entries of Object.values(schedule)) {
        entries.sort((a, b) => (a.time ?? "24:00").localeCompare(b.time ?? "24:00"));
    }
    return schedule;
}
