import { useId, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import "./watch-download.css";

const EMPTY = [];
const FIRST_QUALITY = [0];

export default function DownloadSection({ formats = EMPTY }) {
    const headingId = useId();
    const contentId = useId();
    const [activeIndex, setActiveIndex] = useState(0);
    const [expanded, setExpanded] = useState({});
    const options = Array.isArray(formats) ? formats.filter(Boolean) : EMPTY;
    const index = activeIndex < options.length ? activeIndex : 0;
    const qualities = options[index]?.qualities?.filter(Boolean) ?? EMPTY;
    const selected = expanded[index] ?? FIRST_QUALITY;
    const allOpen = qualities.length > 0 && qualities.every((_, qualityIndex) => selected.includes(qualityIndex));

    function setOpen(next) {
        setExpanded((current) => ({
            ...current,
            [index]: next(current[index] ?? FIRST_QUALITY),
        }));
    }

    function toggleQuality(qualityIndex) {
        setOpen((current) => current.includes(qualityIndex)
            ? current.filter((value) => value !== qualityIndex)
            : [...current, qualityIndex]
        );
    }

    function toggleAll() {
        setOpen(() => allOpen ? [] : qualities.map((_, qualityIndex) => qualityIndex));
    }

    if (!options.length) return null;

    return (
        <section id="download-section" className="watch-download" aria-labelledby={headingId}>
            <div className="watch-download-heading">
                <h2 id={headingId}>Unduh episode</h2>
                {qualities.length > 1 && (
                    <button type="button" className="watch-download-expand" onClick={toggleAll}>
                        {allOpen ? "Tutup semua" : "Buka semua"}
                    </button>
                )}
            </div>

            <div className="watch-download-formats" role="group" aria-label="Format berkas">
                {options.map((option, optionIndex) => (
                    <button
                        key={optionIndex}
                        type="button"
                        aria-pressed={optionIndex === index}
                        onClick={() => setActiveIndex(optionIndex)}
                    >
                        {option.title || "Format " + (optionIndex + 1)}
                    </button>
                ))}
            </div>

            {qualities.length ? (
                <ul className="watch-download-qualities">
                    {qualities.map((quality, qualityIndex) => {
                        const isOpen = selected.includes(qualityIndex);
                        const id = contentId + "-" + qualityIndex;
                        const qualityTitle = quality.title || "Kualitas " + (qualityIndex + 1);
                        const links = quality.urls?.filter((host) => typeof host?.url === "string" && /^(?:https?:)?\/\//i.test(host.url.trim())) ?? EMPTY;
                        const size = quality.size ?? quality.fileSize;
                        const metadata = [size, links.length + " tautan"].filter(Boolean).join(" · ");

                        return (
                            <li key={qualityIndex}>
                                <button
                                    className="watch-download-quality"
                                    type="button"
                                    aria-controls={id}
                                    aria-expanded={isOpen}
                                    onClick={() => toggleQuality(qualityIndex)}
                                >
                                    <strong>{qualityTitle}</strong>
                                    <small>{metadata}</small>
                                    <ChevronDown size={17} aria-hidden="true" />
                                </button>

                                <div id={id} className="watch-download-quality-content" hidden={!isOpen}>
                                    {links.length ? (
                                        <ul className="watch-download-hosts">
                                            {links.map(({ title, url }, linkIndex) => (
                                                <li key={url + "-" + linkIndex}>
                                                    <a href={url.trim()} target="_blank" rel="noopener noreferrer">
                                                        <span>{title || "Tautan " + (linkIndex + 1)}</span>
                                                        <ArrowUpRight size={15} aria-hidden="true" />
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="watch-download-empty">Belum ada tautan untuk kualitas ini.</p>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="watch-download-empty">Belum ada tautan untuk format ini.</p>
            )}
        </section>
    );
}
