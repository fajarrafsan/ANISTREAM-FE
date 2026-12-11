import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import usePassword from "../../hooks/usePassword";
import "./profile-security.css";

// Sama dengan batas Joi di backend.
const MIN_LENGTH = 6;

export default function ChangePassword() {
    const { loading, changePassword } = usePassword();
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [show, setShow] = useState(false);

    const tooShort = newPassword.length > 0 && newPassword.length < MIN_LENGTH;
    const mismatch = confirm.length > 0 && newPassword !== confirm;
    const canSubmit = currentPassword.length > 0 && newPassword.length >= MIN_LENGTH && newPassword === confirm && !loading;
    const inputType = show ? "text" : "password";

    async function handleSubmit(event) {
        event.preventDefault();
        if (!canSubmit) return;

        const result = await changePassword({ currentPassword, newPassword });
        if (result.ok) {
            setCurrentPassword("");
            setNewPassword("");
            setConfirm("");
            setShow(false);
        }
    }

    return (
        <section className="profile-security" aria-labelledby="ubah-password-judul">
            <header className="profile-security-header">
                <h2 id="ubah-password-judul">Ubah password</h2>
                <p>Masukkan password lama untuk mengonfirmasi perubahan.</p>
            </header>

            <form className="profile-security-form" onSubmit={handleSubmit} aria-busy={loading} noValidate>
                <label className="profile-security-field">
                    <span>Password lama</span>
                    <input
                        id="current-password"
                        name="currentPassword"
                        type={inputType}
                        value={currentPassword}
                        onChange={(event) => setCurrentPassword(event.target.value)}
                        autoComplete="current-password"
                        readOnly={loading}
                        required
                    />
                </label>

                <div className="profile-security-new">
                    <div className="profile-security-field">
                        <label htmlFor="profile-new-password">Password baru</label>
                        <input
                            id="profile-new-password"
                            name="newPassword"
                            type={inputType}
                            value={newPassword}
                            onChange={(event) => setNewPassword(event.target.value)}
                            autoComplete="new-password"
                            aria-describedby="profile-password-length"
                            aria-invalid={tooShort}
                            minLength={MIN_LENGTH}
                            readOnly={loading}
                            required
                        />
                        <p id="profile-password-length" className="profile-security-hint" data-invalid={tooShort || undefined}>Minimal {MIN_LENGTH} karakter.</p>
                    </div>
                    <div className="profile-security-field">
                        <label htmlFor="profile-confirm-password">Ulangi password baru</label>
                        <input
                            id="profile-confirm-password"
                            name="confirmPassword"
                            type={inputType}
                            value={confirm}
                            onChange={(event) => setConfirm(event.target.value)}
                            autoComplete="new-password"
                            aria-describedby={mismatch ? "profile-password-mismatch" : undefined}
                            aria-invalid={mismatch}
                            readOnly={loading}
                            required
                        />
                        <p id="profile-password-mismatch" className="profile-security-hint" data-invalid aria-live="polite">
                            {mismatch ? "Konfirmasi password tidak cocok." : null}
                        </p>
                    </div>
                </div>

                <div className="profile-security-actions">
                    <button
                        type="button"
                        className="profile-security-visibility"
                        aria-controls="current-password profile-new-password profile-confirm-password"
                        onClick={() => setShow((previous) => !previous)}
                    >
                        {show ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                        {show ? "Sembunyikan" : "Tampilkan"} password
                    </button>
                    <button type="submit" className="profile-security-submit" disabled={!canSubmit}>
                        {loading && <Loader2 size={15} className="profile-security-spinner" aria-hidden="true" />}
                        {loading ? "Menyimpan…" : "Simpan"}
                    </button>
                </div>
            </form>
        </section>
    );
}
