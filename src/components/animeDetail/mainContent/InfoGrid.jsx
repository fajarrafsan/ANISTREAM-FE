import { useState } from "react";
import { Languages, Play } from "lucide-react";
import { buildTrailerEmbedUrl, getAnimeTitle, getSeasonYear } from "../../../utils/animeDetailUtils";
import { stripHtml } from "../../../utils/htmlParser";

const seasons = { WINTER: "Dingin", SPRING: "Semi", SUMMER: "Panas", FALL: "Gugur" };
const sources = {
    ORIGINAL: "Cerita orisinal",
    MANGA: "Manga",
    LIGHT_NOVEL: "Novel ringan",
    VISUAL_NOVEL: "Novel visual",
    VIDEO_GAME: "Gim video",
    WEB_NOVEL: "Novel web",
};
const excerptLength = 420;
const translationLimit = 500;

function Synopsis({ text }) {
    const [expanded, setExpanded] = useState(false);
    const [translated, setTranslated] = useState("");
    const [showTranslation, setShowTranslation] = useState(false);
    const [translating, setTranslating] = useState(false);
    const [translationFailed, setTranslationFailed] = useState(false);
    const hasExcerpt = text.length > excerptLength;
    const excerpt = text.slice(0, excerptLength).replace(/\s+\S*$/, "");

    async function translate() {
        if (showTranslation || translated) {
            setShowTranslation(!showTranslation);
            return;
        }
        setTranslating(true);
        setTranslationFailed(false);
        try {
            const query = new URLSearchParams({ q: text.slice(0, translationLimit), langpair: "en|id" });
            const response = await fetch(`https://api.mymemory.translated.net/get?${query}`);
            const data = await response.json();
            const result = data?.responseData?.translatedText;
            if (!response.ok || data.responseStatus !== 200 || !result) throw new Error();
            setTranslated(result);
            setShowTranslation(true);
        } catch {
            setTranslationFailed(true);
        } finally {
            setTranslating(false);
        }
    }

    return (
        <section className="detail-synopsis" aria-labelledby="detail-synopsis-title">
            <h2 id="detail-synopsis-title">Sinopsis</h2>
            <p id="detail-synopsis-text">
                {showTranslation ? translated : text && hasExcerpt && !expanded ? `${excerpt}…` : text || "Sinopsis belum tersedia."}
            </p>
            {text && (
                <div className="detail-synopsis-actions">
                    {hasExcerpt && !showTranslation && (
                        <button type="button" className="detail-text-action" aria-expanded={expanded} aria-controls="detail-synopsis-text" onClick={() => setExpanded(!expanded)}>
                            {expanded ? "Ringkas" : "Baca selengkapnya"}
                        </button>
                    )}
                    <button type="button" className="detail-text-action" onClick={translate} disabled={translating}>
                        <Languages size={15} aria-hidden="true" />
                        {translating ? "Menerjemahkan…" : showTranslation ? "Teks asli" : text.length > translationLimit ? "Terjemahkan cuplikan" : "Terjemahkan"}
                    </button>
                </div>
            )}
            {translationFailed && <p className="detail-caption" role="status">Terjemahan belum bisa dimuat.</p>}
        </section>
    );
}

function Trailer({ title, trailer, embed }) {
    const [playing, setPlaying] = useState(false);

    return (
        <section id="section-trailer" className="detail-trailer" aria-labelledby="detail-trailer-title">
            <h2 id="detail-trailer-title">Trailer</h2>
            <div className="detail-trailer-frame">
                {playing ? (
                    <iframe
                        src={embed}
                        title={`Trailer ${title}`}
                        allow="autoplay; encrypted-media; picture-in-picture"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                    />
                ) : (
                    <button type="button" onClick={() => setPlaying(true)} aria-label="Putar trailer">
                        {trailer.thumbnail && <img src={trailer.thumbnail} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true; }} />}
                        <span><Play size={19} fill="currentColor" aria-hidden="true" /></span>
                    </button>
                )}
            </div>
        </section>
    );
}

export default function InfoGrid({ anime }) {
    const synopsis = stripHtml(String(anime.description || anime.synopsis || ""));
    const embed = buildTrailerEmbedUrl(anime.trailer, { autoplay: true });
    const year = getSeasonYear(anime);
    const season = seasons[anime.season] ?? anime.season;
    const release = [season, year].filter(Boolean).join(" ");
    const studios = (anime.studios ?? []).map((studio) => studio?.name ?? studio).filter((name) => typeof name === "string" && name).join(", ");
    const facts = [
        ["Durasi", anime.duration ? `${anime.duration} menit per episode` : null],
        ["Studio", studios || anime.mainStudio],
        ["Rilis", release],
        ["Adaptasi", sources[anime.source] ?? anime.source?.replaceAll("_", " ").toLowerCase()],
        ["Total episode", anime.totalEpisodes],
        ["Peringkat AniList", anime.globalRank ? `#${anime.globalRank}` : null],
        ["Genre", anime.genres?.filter(Boolean).join(", ")],
    ].filter(([, value]) => value);

    return (
        <aside className="detail-facts" aria-label="Tentang anime">
            <Synopsis text={synopsis} />
            {facts.length > 0 && (
                <section className="detail-metadata" aria-labelledby="detail-facts-title">
                    <h2 id="detail-facts-title">Informasi anime</h2>
                    <dl>
                        {facts.map(([label, value]) => (
                            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                        ))}
                    </dl>
                </section>
            )}
            {embed && <Trailer title={getAnimeTitle(anime)} trailer={anime.trailer} embed={embed} />}
        </aside>
    );
}
