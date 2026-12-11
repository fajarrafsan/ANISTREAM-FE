import { useState } from "react";

export default function CoverBanner({ displayCover }) {
    const [failedSource, setFailedSource] = useState(null);

    if (!displayCover || displayCover === failedSource) return null;

    return (
        <div className="profile-cover" aria-hidden="true">
            <img className="profile-cover-photo" src={displayCover} alt="" onError={() => setFailedSource(displayCover)} />
        </div>
    );
}
