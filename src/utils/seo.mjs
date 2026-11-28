export const SITE_NAME = "Rafsanime";
export const SITE_URL = "https://rafsanime.fajarrafsan.my.id/";
export const ANIME_INDEX_PATH = "daftar-anime";
export const HOME_TITLE = "Rafsanime — Nonton Anime Subtitle Indonesia";
export const HOME_DESCRIPTION = "Jelajahi anime subtitle Indonesia di Rafsanime. Temukan sinopsis, daftar episode, dan detail seri favoritmu.";

export const WEBSITE_STRUCTURED_DATA = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "id-ID",
};

export function normalizeAnimeSlug(value) {
    if (typeof value !== "string" || !value) throw new Error("ID anime kosong.");
    let decoded;
    try {
        decoded = decodeURIComponent(value);
    } catch {
        throw new Error("ID anime memiliki encoding URL yang rusak.");
    }
    const hasControl = [...decoded].some((character) => character.codePointAt(0) < 32 || character === "\u007f");
    if (decoded.trim() !== decoded || decoded === "." || decoded === ".." || /[/\\?#]/.test(decoded) || hasControl) {
        throw new Error("ID anime bukan satu segmen URL yang aman.");
    }
    return encodeURIComponent(decoded);
}

export function getDetailSlug(pathname) {
    const match = /^\/anime\/detail\/([^/]+)\/?$/i.exec(pathname);
    if (!match) return null;
    try {
        return normalizeAnimeSlug(match[1]);
    } catch {
        return null;
    }
}

export function createDetailMetadata(slug, name) {
    const url = new URL("anime/detail/" + normalizeAnimeSlug(slug), SITE_URL).href;
    const title = name + " Subtitle Indonesia | " + SITE_NAME;
    const description = "Sinopsis, daftar episode, dan informasi " + name + " di Rafsanime.";

    return {
        url,
        title,
        description,
        structuredData: {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: title,
            url,
            description,
            inLanguage: "id-ID",
            mainEntity: { "@type": "CreativeWork", name },
            isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
        },
    };
}
