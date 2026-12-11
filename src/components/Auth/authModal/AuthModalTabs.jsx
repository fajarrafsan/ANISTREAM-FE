const modes = [
    { id: "login", name: "Masuk" },
    { id: "register", name: "Daftar" },
];

export default function AuthModalTabs({ activeTab, onChange }) {
    function handleKeys(event, index) {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        let next;

        if (event.key === "ArrowLeft" || event.key === "ArrowRight") next = 1 - index;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = modes.length - 1;
        else return;

        event.preventDefault();
        onChange(modes[next].id);
        event.currentTarget.parentElement.children[next]?.focus();
    }

    return (
        <div className="aml-tabs" role="tablist" aria-label="Masuk atau daftar">
            {modes.map(({ id, name }, index) => (
                <button
                    key={id}
                    id={`auth-${id}-tab`}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === id}
                    aria-controls="auth-form-panel"
                    tabIndex={activeTab === id ? 0 : -1}
                    onClick={() => onChange(id)}
                    onKeyDown={(event) => handleKeys(event, index)}
                >
                    {name}
                </button>
            ))}
        </div>
    );
}
