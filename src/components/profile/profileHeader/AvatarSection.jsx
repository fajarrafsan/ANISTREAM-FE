import { useState } from "react";

export default function AvatarSection({ displayAvatar, initial }) {
    const [failedSource, setFailedSource] = useState(null);

    return (
        <div className="profile-avatar" aria-hidden="true">
            <span className="profile-avatar-image">
                <span>{initial}</span>
                {displayAvatar && displayAvatar !== failedSource && (
                    <img src={displayAvatar} alt="" onError={() => setFailedSource(displayAvatar)} />
                )}
            </span>
        </div>
    );
}
