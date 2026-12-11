import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronRight, Clapperboard } from "lucide-react";
import TabArtwork from "./TabArtwork";

const INITIAL_TAGS_LIMIT = 10;
const relationLabels = {
    ADAPTATION: "Adaptasi",
    PREQUEL: "Prekuel",
    SEQUEL: "Sekuel",
    SIDE_STORY: "Cerita sampingan",
    SPIN_OFF: "Spin-off",
    ALTERNATIVE: "Alternatif",
    SUMMARY: "Ringkasan",
    CHARACTER: "Karakter",
    SOURCE: "Sumber",
    COMPILATION: "Kompilasi",
    CONTAINS: "Bagian dari",
    OTHER: "Lainnya",
};

function getSlug(relation, title) {
    return relation.animeId || relation.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export default function RelationsTab({ relations = [], tags = [] }) {
    const tagsId = useId();
    const [tagsExpanded, setTagsExpanded] = useState(false);
    const visibleTags = tagsExpanded ? tags : tags.slice(0, INITIAL_TAGS_LIMIT);

    return (
        <div className="detail-relations">
            <section>
                <div className="detail-extras-heading"><h2>Karya terkait</h2></div>
                {relations.length ? (
                    <ul className="detail-relation-list">
                        {relations.filter(Boolean).map((relation, index) => {
                            const isManga = relation.mediaType === "MANGA" || relation.format === "MANGA";
                            const title = (typeof relation.title === "string" ? relation.title : relation.title?.romaji || relation.title?.english) || "";
                            const slug = title && getSlug(relation, title);
                            const type = relationLabels[relation.relationType] ?? "Karya terkait";
                            const content = (
                                <>
                                    <TabArtwork source={relation.cover} icon={Clapperboard} />
                                    <span className="detail-relation-copy">
                                        <span className="detail-extras-muted">{type}{isManga ? " · Manga" : ""}</span>
                                        <strong>{title || "Judul belum tersedia"}</strong>
                                    </span>
                                </>
                            );

                            return (
                                <li key={relation.id ?? `${title}-${index}`}>
                                    {isManga && relation.id ? (
                                        <a className="detail-relation-row" href={`https://anilist.co/manga/${encodeURIComponent(relation.id)}`} target="_blank" rel="noopener noreferrer" aria-label={`${title || "Manga"} (tab baru)`}>
                                            {content}<ArrowUpRight size={16} aria-hidden="true" />
                                        </a>
                                    ) : !isManga && slug ? (
                                        <Link className="detail-relation-row" to={`/anime/detail/${encodeURIComponent(slug)}`}>
                                            {content}<ChevronRight size={17} aria-hidden="true" />
                                        </Link>
                                    ) : <div className="detail-relation-row">{content}</div>}
                                </li>
                            );
                        })}
                    </ul>
                ) : <p className="detail-extras-empty">Belum ada data karya terkait.</p>}
            </section>
            <section>
                <div className="detail-extras-heading">
                    <h2>Tema</h2>
                    {tags.length > INITIAL_TAGS_LIMIT && (
                        <button className="detail-extras-text-action" type="button" aria-expanded={tagsExpanded} aria-controls={tagsId} onClick={() => setTagsExpanded((open) => !open)}>
                            {tagsExpanded ? "Tampilkan lebih sedikit" : `Lihat semua ${tags.length} tema`}
                        </button>
                    )}
                </div>
                {tags.length ? (
                    <ul id={tagsId} className="detail-tag-list">
                        {visibleTags.map((tag, index) => (
                            <li key={tag.name ?? index}>
                                {tag.name}
                                {Number(tag.rank) > 0 && <span className="detail-extras-muted">{tag.rank}%</span>}
                            </li>
                        ))}
                    </ul>
                ) : <p className="detail-extras-empty">Tema belum tersedia.</p>}
            </section>
        </div>
    );
}
