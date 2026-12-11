import { Camera, ImagePlus, LogOut, Pencil, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../../api/axios";
import { useAuth } from "../../../context/AuthContext";
import useToast from "../../../hooks/useToast";
import { ProfileImage } from "../ProfilePanel";
import AvatarSection from "./AvatarSection";
import BioSection from "./BioSection";
import CoverBanner from "./CoverBanner";

const avatarPresets = [
    { name: "Sung Jin-woo", url: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=300&auto=format&fit=crop&q=80" },
    { name: "Satoru Gojo", url: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=300&auto=format&fit=crop&q=80" },
    { name: "Cyber Samurai", url: "https://images.unsplash.com/photo-1563089145-599997674d42?w=300&auto=format&fit=crop&q=80" },
    { name: "Anime Heroine", url: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=300&auto=format&fit=crop&q=80" },
    { name: "Neon Shinobi", url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop&q=80" },
    { name: "Blade Master", url: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=300&auto=format&fit=crop&q=80" },
];

const maxImageBytes = 5 * 1024 * 1024;

function imageSource(value) {
    return typeof value === "string" && /^(https?:\/\/|blob:|data:image\/)/i.test(value) ? value : null;
}

function serverMessage(payload, fallback) {
    const message = payload?.errors ?? payload?.message;
    return typeof message === "string" && message ? message : fallback;
}

export default function ProfileHeader() {
    const { user, logout, updateUser } = useAuth();
    const toast = useToast();
    const navigate = useNavigate();

    const [editing, setEditing] = useState(false);
    const [bioDraft, setBioDraft] = useState("");
    const [pending, setPending] = useState(null);
    const [preview, setPreview] = useState(null);
    const [error, setError] = useState("");
    const [avatarDialogOpen, setAvatarDialogOpen] = useState(false);

    const editButton = useRef(null);
    const returnToEditButton = useRef(false);
    const bioField = useRef(null);
    const avatarButton = useRef(null);
    const avatarInput = useRef(null);
    const coverInput = useRef(null);
    const avatarDialog = useRef(null);

    const displayName = user?.username || user?.name || user?.email?.split("@")[0] || "Pengguna";
    const currentBio = user?.profil?.bio ?? user?.profile?.bio ?? user?.bio ?? "";
    const avatar = imageSource(user?.profil?.avatar || user?.profile?.avatar || user?.avatar);
    const cover = imageSource(user?.profil?.cover || user?.profile?.cover || user?.cover);
    const displayAvatar = preview?.field === "avatar" ? preview.source : avatar;
    const displayCover = preview?.field === "cover" ? preview.source : cover;
    const busy = pending !== null;

    useEffect(() => {
        if (!editing) {
            if (returnToEditButton.current) editButton.current?.focus();
            returnToEditButton.current = false;
            return;
        }
        const field = bioField.current;
        field?.focus();
        if (field) field.setSelectionRange(field.value.length, field.value.length);
    }, [editing]);

    useEffect(() => {
        if (avatarDialogOpen && !avatarDialog.current?.open) avatarDialog.current?.showModal();
    }, [avatarDialogOpen]);

    function closeEditor() {
        returnToEditButton.current = true;
        setEditing(false);
        setError("");
    }

    function toggleEditor() {
        if (editing) {
            closeEditor();
        } else {
            setBioDraft(currentBio);
            setError("");
            setEditing(true);
        }
    }

    async function submitProfile(body, fallback) {
        const { data } = await api.put("/user/profile", body);
        if (!data?.success || !data.data) {
            setError(serverMessage(data, fallback));
            return false;
        }
        updateUser({ ...(user?.profil ?? user?.profile), ...data.data });
        return true;
    }

    async function saveBio() {
        const bio = bioDraft.trim();
        if (busy || bio === currentBio) return;
        const fallback = "Bio belum bisa disimpan.";
        setError("");
        setPending("bio");

        try {
            if (await submitProfile({ bio }, fallback)) {
                closeEditor();
                toast.success("Bio berhasil disimpan.");
            }
        } catch (requestError) {
            setError(serverMessage(requestError.response?.data, fallback));
        } finally {
            setPending(null);
        }
    }

    async function saveImage(field, source, getFile) {
        if (busy) return;
        const label = field === "avatar" ? "Foto profil" : "Sampul";
        const fallback = `${label} belum bisa diperbarui.`;
        setPending(field);
        setPreview({ field, source });
        setError("");

        try {
            const file = await getFile();
            const body = new FormData();
            body.append(field, file);

            if (await submitProfile(body, fallback)) {
                toast.success(`${label} berhasil diperbarui.`);
                if (field === "avatar" && avatarDialog.current?.open) avatarDialog.current.close();
            }
        } catch (requestError) {
            setError(serverMessage(requestError.response?.data, fallback));
        } finally {
            setPreview(null);
            setPending(null);
        }
    }

    async function handleImageChange(event, field) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file || busy) return;

        if (file.type && !file.type.startsWith("image/")) {
            setError("Pilih file gambar yang valid.");
            return;
        }
        if (file.size > maxImageBytes) {
            setError("Ukuran gambar maksimal 5 MB.");
            return;
        }

        const source = URL.createObjectURL(file);
        try {
            await saveImage(field, source, () => file);
        } finally {
            URL.revokeObjectURL(source);
        }
    }

    function selectPreset(preset) {
        saveImage("avatar", preset.url, async () => {
            const response = await fetch(preset.url);
            if (!response.ok) throw new Error("Preset unavailable");
            const blob = await response.blob();
            return new File([blob], "avatar.jpg", { type: blob.type || "image/jpeg" });
        });
    }

    function closeAvatarDialog() {
        setAvatarDialogOpen(false);
        avatarButton.current?.focus();
    }

    function openAvatarDialog() {
        setError("");
        setAvatarDialogOpen(true);
    }

    async function handleLogout() {
        navigate("/");
        await logout();
    }

    return (
        <header className="profile-hero">
            <div className="profile-hero-details">
                <div className="profile-identity">
                    <AvatarSection displayAvatar={displayAvatar} initial={displayName.charAt(0).toUpperCase()} />
                    <div className="profile-identity-copy">
                        <h1 className="profile-identity-name">{displayName}</h1>
                        {user?.email && <p className="profile-email">{user.email}</p>}
                        {currentBio && <p className="profile-identity-bio">{currentBio}</p>}
                    </div>
                </div>

                <div className="profile-identity-actions">
                    <button
                        type="button"
                        className="profile-identity-edit"
                        ref={editButton}
                        aria-expanded={editing}
                        aria-controls="profile-edit-panel"
                        disabled={busy}
                        onClick={toggleEditor}
                    >
                        <Pencil size={15} aria-hidden="true" /> Edit profil
                    </button>
                    <button type="button" onClick={handleLogout} className="profile-logout" disabled={busy}>
                        <LogOut size={16} aria-hidden="true" /> Keluar
                    </button>
                </div>

                <CoverBanner displayCover={displayCover} />
            </div>

            <div className="profile-edit-panel" id="profile-edit-panel" hidden={!editing}>
                {editing && (
                    <>
                        <div className="profile-edit-images">
                            <button type="button" className="profile-text-button" ref={avatarButton} aria-haspopup="dialog" disabled={busy} onClick={openAvatarDialog}>
                                <Camera size={16} aria-hidden="true" /> Ubah foto profil
                            </button>
                            <button type="button" className="profile-text-button" disabled={busy} onClick={() => coverInput.current?.click()}>
                                <ImagePlus size={16} aria-hidden="true" /> {cover ? "Ubah sampul" : "Tambah sampul"}
                            </button>
                        </div>
                        {!avatarDialogOpen && error && <p className="profile-edit-status" role="alert">{error}</p>}
                        {!avatarDialogOpen && (pending === "avatar" || pending === "cover") && (
                            <p className="profile-edit-status" role="status">{pending === "avatar" ? "Mengunggah foto profil…" : "Mengunggah sampul…"}</p>
                        )}
                        <BioSection
                            value={bioDraft}
                            busy={busy}
                            saving={pending === "bio"}
                            unchanged={bioDraft.trim() === currentBio}
                            inputRef={bioField}
                            onChange={setBioDraft}
                            onSave={saveBio}
                            onCancel={closeEditor}
                        />
                    </>
                )}
            </div>

            <input type="file" ref={avatarInput} accept="image/*" onChange={(event) => handleImageChange(event, "avatar")} hidden />
            <input type="file" ref={coverInput} accept="image/*" onChange={(event) => handleImageChange(event, "cover")} hidden />

            <dialog
                ref={avatarDialog}
                className="profile-avatar-dialog"
                aria-labelledby="profile-avatar-title"
                onClose={closeAvatarDialog}
                onCancel={(event) => { if (busy) event.preventDefault(); }}
            >
                {avatarDialogOpen && (
                    <div className="profile-avatar-dialog-content">
                        <div className="profile-panel-head">
                            <h2 id="profile-avatar-title">Ubah foto profil</h2>
                            <button type="button" className="profile-icon-button" aria-label="Tutup pilihan foto" disabled={busy} onClick={() => avatarDialog.current?.close()}>
                                <X size={18} aria-hidden="true" />
                            </button>
                        </div>

                        <button type="button" className="profile-primary-button" disabled={busy} onClick={() => {
                            setError("");
                            avatarDialog.current?.close();
                            avatarInput.current?.click();
                        }}>
                            <Upload size={17} aria-hidden="true" /> Unggah foto
                        </button>

                        <p className="profile-avatar-preset-label">Atau pilih avatar</p>
                        <div className="profile-avatar-presets">
                            {avatarPresets.map((preset) => (
                                <button key={preset.name} type="button" disabled={busy} onClick={() => selectPreset(preset)}>
                                    <span className="profile-avatar-preset-image"><ProfileImage src={preset.url} /></span>
                                    <span>{preset.name}</span>
                                </button>
                            ))}
                        </div>
                        {pending === "avatar" && <p role="status" className="profile-edit-status">Menyimpan foto profil…</p>}
                        {error && <p role="alert" className="profile-edit-status">{error}</p>}
                    </div>
                )}
            </dialog>
        </header>
    );
}
