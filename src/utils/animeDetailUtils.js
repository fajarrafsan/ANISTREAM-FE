/** Resolve display title whether API returns a string or { main, romaji, ... }. */
export function getAnimeTitle(anime, fallback = "Anime") {
    const title = anime?.title;
    if (typeof title === "string" && title.trim()) return title;
    if (title && typeof title === "object") {
        return title.main ?? title.romaji ?? title.english ?? title.native ?? fallback;
    }
    return fallback;
}

export function getAnimeTitleParts(anime) {
    const title = anime?.title;
    if (typeof title === "string") {
        return { main: title, romaji: "", native: "", english: title };
    }
    return {
        main: title?.main ?? title?.romaji ?? title?.english ?? "Anime",
        romaji: title?.romaji ?? "",
        native: title?.native ?? "",
        english: title?.english ?? "",
    };
}

export function getAnimeId(anime) {
    return anime?.animeId ?? anime?.id ?? anime?._id ?? anime?.malId ?? null;
}

export function getSeasonYear(anime) {
    return anime?.seasonYear ?? anime?.year ?? null;
}

export function getDetailEpisodeSlug(episode) {
    const slug = episode?.slug || episode?.episodeId;
    return typeof slug === "string" ? slug.trim() : "";
}

export function getDetailEpisodeNumber(title, slug) {
    const number = String(title ?? "").trim().match(/^(?:(?:episode|ep\.?)\s*)?(\d+(?:[.,]\d+)?)(?=\s|$)/i)
        ?? slug.match(/(?:^|-)episode-(\d+(?:\.\d+)?)(?=-|$)/i);
    return number ? Number(number[1].replace(",", ".")) : null;
}

export function buildTrailerEmbedUrl(trailer, { autoplay = false } = {}) {
    const isYouTube = !trailer?.site || trailer.site.toLowerCase() === "youtube";
    const base = trailer?.embedUrl || (isYouTube && trailer?.id
        ? `https://www.youtube.com/embed/${encodeURIComponent(trailer.id)}`
        : null);

    if (!base) return null;

    try {
        const url = new URL(base);
        if (url.protocol !== "https:") return null;
        if (autoplay) {
            url.searchParams.set("autoplay", "1");
        }
        return url.toString();
    } catch {
        return null;
    }
}
