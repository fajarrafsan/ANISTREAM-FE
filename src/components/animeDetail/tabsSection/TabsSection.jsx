import { useId } from "react";
import CharactersTab from "./CharactersTab";
import RelationsTab from "./RelationsTab";
import CommentsTab from "../comments/CommentsTab";
import "./detail-extras.css";

const tabs = [
    { id: "characters", label: "Karakter" },
    { id: "relations", label: "Relasi" },
    { id: "comments", label: "Komentar" },
];

export default function TabsSection({ anime, activeTab, onTabChange, commentsApi }) {
    const baseId = useId();
    const currentTab = tabs.some((tab) => tab.id === activeTab) ? activeTab : tabs[0].id;
    const animeKey = anime?.animeId ?? anime?.id;

    function handleTabKeys(event, index) {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        let next;
        switch (event.key) {
            case "ArrowLeft": next = (index - 1 + tabs.length) % tabs.length; break;
            case "ArrowRight": next = (index + 1) % tabs.length; break;
            case "Home": next = 0; break;
            case "End": next = tabs.length - 1; break;
            default: return;
        }

        event.preventDefault();
        onTabChange(tabs[next].id);
        event.currentTarget.parentElement.children[next]?.focus();
    }

    return (
        <section className="detail-extras" aria-label="Informasi tambahan anime">
            <div className="detail-extras-tabs" role="tablist" aria-label="Informasi tambahan">
                {tabs.map(({ id, label }, index) => (
                    <button
                        key={id}
                        type="button"
                        role="tab"
                        id={`${baseId}-${id}`}
                        aria-selected={currentTab === id}
                        aria-controls={`${baseId}-${id}-panel`}
                        tabIndex={currentTab === id ? 0 : -1}
                        onClick={() => onTabChange(id)}
                        onKeyDown={(event) => handleTabKeys(event, index)}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {tabs.map(({ id }) => (
                <div
                    key={id}
                    className="detail-extras-panel"
                    id={`${baseId}-${id}-panel`}
                    role="tabpanel"
                    aria-labelledby={`${baseId}-${id}`}
                    hidden={currentTab !== id}
                    tabIndex={currentTab === id ? 0 : undefined}
                >
                    {currentTab === id && id === "characters" && <CharactersTab key={animeKey} characters={anime?.characters ?? []} />}
                    {currentTab === id && id === "relations" && <RelationsTab key={animeKey} relations={anime?.relations ?? []} tags={anime?.tags ?? []} />}
                    {currentTab === id && id === "comments" && <CommentsTab commentsApi={commentsApi} detail />}
                </div>
            ))}
        </section>
    );
}
