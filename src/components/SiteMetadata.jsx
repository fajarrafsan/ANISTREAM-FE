import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getAnimeTitle } from "../utils/animeDetailUtils";
import { stripHtml } from "../utils/htmlParser";
import { SITE_URL, HOME_TITLE, HOME_DESCRIPTION, WEBSITE_STRUCTURED_DATA, getDetailSlug, createDetailMetadata } from "../utils/seo.mjs";

const PAGE_TITLES = {
    profile: "Profil",
    catalog: "Katalog Anime",
    schedule: "Jadwal Anime",
    batch: "Batch Anime",
    anime: "Detail Anime",
    episode: "Tonton Anime",
    "reset-password": "Atur Ulang Kata Sandi",
    unauthorized: "Akses Ditolak",
    403: "Akses Ditolak",
};

function setMeta(attribute, name, content) {
    let element = document.head.querySelector(`meta[${attribute}="${name}"]`);
    if (!content) {
        element?.remove();
        return;
    }
    if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
    }
    element.content = content;
}

function setCanonical(url) {
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!url) {
        canonical?.remove();
        return;
    }
    if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
    }
    canonical.href = url;
}

function setStructuredData(id, value) {
    let element = document.getElementById(id);
    if (!value) {
        element?.remove();
        return;
    }
    if (!element) {
        element = document.createElement("script");
        element.id = id;
        element.type = "application/ld+json";
        document.head.appendChild(element);
    }
    element.textContent = JSON.stringify(value);
}

function getStaticAnimeName(url) {
    const canonical = document.head.querySelector('link[rel="canonical"]');
    const schema = document.head.querySelector('#anime-structured-data[data-seo-static]');
    if (!schema || canonical?.href !== url) return "";

    try {
        const metadata = JSON.parse(schema.textContent);
        const name = metadata.mainEntity?.name;
        return metadata.url === url && typeof name === "string" ? name.trim() : "";
    } catch {
        return "";
    }
}

function getShareImage(anime) {
    return [anime?.poster, anime?.coverImage?.extraLarge, anime?.coverImage?.large]
        .find((source) => typeof source === "string" && /^https:\/\//i.test(source));
}

export default function SiteMetadata({ anime = null, loading = false, error = null, notFound = false }) {
    const { pathname } = useLocation();

    useEffect(() => {
        const isHome = pathname === "/";
        const slug = getDetailSlug(pathname);
        const url = slug ? `${SITE_URL}anime/detail/${slug}` : `${SITE_URL}${pathname.slice(1).replace(/\/$/, "")}`;
        const staticName = slug ? getStaticAnimeName(url) : "";

        if (staticName && !notFound && (loading || error)) return;

        const resolvedTitle = slug && !loading && !error && !notFound ? getAnimeTitle(anime, "") : "";
        const animeTitle = typeof resolvedTitle === "string" && resolvedTitle.trim() ? staticName || resolvedTitle.trim() : "";
        const detail = animeTitle ? createDetailMetadata(slug, animeTitle) : null;
        const pageTitle = PAGE_TITLES[pathname.split("/")[1].toLowerCase()] || "Halaman";
        const title = isHome ? HOME_TITLE : detail?.title ?? `${slug && (notFound || error) ? "Anime Tidak Tersedia" : pageTitle} | Rafsanime`;
        const synopsis = detail && typeof anime.synopsis === "string" ? stripHtml(anime.synopsis) : "";
        const description = isHome ? HOME_DESCRIPTION : synopsis ? `${animeTitle} di Rafsanime. ${synopsis}`.slice(0, 160) : detail?.description ?? `${pageTitle} di Rafsanime.`;
        const indexable = isHome || Boolean(slug && !notFound && (detail || loading));
        const image = detail ? getShareImage(anime) : null;

        document.title = title;
        setMeta("name", "description", description);
        setMeta("name", "robots", indexable ? "index, follow" : "noindex, follow");
        setMeta("property", "og:title", title);
        setMeta("property", "og:description", description);
        setMeta("property", "og:url", url);
        setMeta("property", "og:image", image);
        setMeta("name", "twitter:title", title);
        setMeta("name", "twitter:description", description);
        setMeta("name", "twitter:image", image);

        setCanonical(isHome ? SITE_URL : detail?.url);
        setStructuredData("website-structured-data", isHome ? WEBSITE_STRUCTURED_DATA : null);
        setStructuredData("anime-structured-data", detail?.structuredData);
    }, [pathname, anime, loading, error, notFound]);

    return null;
}
