const maxLength = 160;

export default function BioSection({ value, onChange, onSave, onCancel, busy, saving, unchanged, inputRef }) {
    function handleKeyDown(event) {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Escape" && !busy) {
            event.preventDefault();
            onCancel();
        } else if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            if (!busy && !unchanged) onSave();
        }
    }

    return (
        <form className="profile-bio" onSubmit={(event) => { event.preventDefault(); onSave(); }}>
            <div className="profile-bio-head">
                <label htmlFor="profile-bio-field">Bio</label>
            </div>
            <textarea
                id="profile-bio-field"
                className="profile-field"
                ref={inputRef}
                value={value}
                disabled={saving}
                onChange={(event) => onChange(event.target.value)}
                onKeyDown={handleKeyDown}
                aria-describedby="profile-bio-count"
                maxLength={maxLength}
                rows={3}
            />
            <div className="profile-bio-actions">
                <span id="profile-bio-count">{value.length}/{maxLength}</span>
                <button type="button" className="profile-text-button" onClick={onCancel} disabled={busy}>Batal</button>
                <button type="submit" className="profile-primary-button" disabled={busy || unchanged}>{saving ? "Menyimpan…" : "Simpan bio"}</button>
            </div>
        </form>
    );
}
