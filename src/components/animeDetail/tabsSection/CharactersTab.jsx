import { useState } from "react";
import { ChevronLeft, ChevronRight, Mic, UserRound } from "lucide-react";
import TabArtwork from "./TabArtwork";

const PAGE_SIZE = 6;
const roles = [
    { id: "ALL", label: "Semua" },
    { id: "MAIN", label: "Utama" },
    { id: "SUPPORT", label: "Pendukung" },
];

function getPortrait(person) {
    if (typeof person?.image === "string") return person.image;
    return person?.image?.large ?? person?.image?.medium ?? person?.images?.jpg?.image_url;
}

export default function CharactersTab({ characters = [] }) {
    const [currentPage, setCurrentPage] = useState(1);
    const [role, setRole] = useState("ALL");
    const sorted = characters
        .filter((item) => Boolean(item?.character?.name))
        .sort((a, b) => Number(b.role === "MAIN") - Number(a.role === "MAIN"));
    const filtered = sorted.filter((item) => role === "ALL" || (role === "MAIN") === (item.role === "MAIN"));
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const page = Math.min(currentPage, totalPages);
    const items = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    return (
        <div>
            <div className="detail-extras-heading">
                <h2>Karakter dan pengisi suara</h2>
                {sorted.length > 0 && (
                    <div className="detail-extras-filters" role="group" aria-label="Filter peran">
                        {roles.map(({ id, label }) => (
                            <button key={id} type="button" aria-pressed={role === id} onClick={() => {
                                setRole(id);
                                setCurrentPage(1);
                            }}>{label}</button>
                        ))}
                    </div>
                )}
            </div>

            {items.length > 0 ? (
                <ul className="detail-character-list">
                    {items.map(({ character, seiyuu, role: itemRole }, index) => (
                        <li key={character.id ?? `${character.name}-${index}`}>
                            <div className="detail-person">
                                <TabArtwork source={getPortrait(character)} icon={UserRound} />
                                <div>
                                    <span className="detail-extras-muted">{itemRole === "MAIN" ? "Utama" : "Pendukung"}</span>
                                    <strong>{character.name}</strong>
                                </div>
                            </div>
                            <div className="detail-person detail-voice">
                                <TabArtwork source={getPortrait(seiyuu)} icon={Mic} />
                                <div>
                                    <span className="detail-extras-muted">Pengisi suara</span>
                                    <strong>{seiyuu?.name ?? "Belum tersedia"}</strong>
                                    {(seiyuu?.nativeName ?? seiyuu?.native) && <span className="detail-extras-muted">{seiyuu.nativeName ?? seiyuu.native}</span>}
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : <p className="detail-extras-empty">{sorted.length ? "Tidak ada karakter pada kategori ini." : "Data karakter belum tersedia."}</p>}

            {totalPages > 1 && (
                <div className="detail-extras-pagination">
                    <p role="status">Halaman {page} dari {totalPages}</p>
                    <div>
                        <button type="button" aria-label="Halaman sebelumnya" disabled={page === 1} onClick={() => setCurrentPage(page - 1)}>
                            <ChevronLeft size={19} aria-hidden="true" />
                        </button>
                        <button type="button" aria-label="Halaman selanjutnya" disabled={page === totalPages} onClick={() => setCurrentPage(page + 1)}>
                            <ChevronRight size={19} aria-hidden="true" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
