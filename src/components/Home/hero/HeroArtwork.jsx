import { useState } from "react";

export default function HeroArtwork({ banner, poster, priority }) {
    const candidates = [...new Set([banner, poster].filter(Boolean))];
    const [attempt, setAttempt] = useState(0);
    const [loaded, setLoaded] = useState(null);
    const source = candidates[attempt];
    if (!source) return null;

    const isLoaded = source === loaded?.source;
    const ratio = isLoaded ? loaded.ratio : null;
    const usePoster = source === poster || (ratio && ratio < 1.2);

    return (
        <div
            className="home-hero-picture"
            data-portrait={usePoster || undefined}
            data-panorama={ratio >= 3 && !usePoster || undefined}
        >
            {isLoaded && usePoster && <img className="home-hero-poster-backdrop" src={source} alt="" />}
            <img
                className="home-hero-image"
                key={source}
                src={source}
                alt=""
                fetchPriority={priority ? "high" : undefined}
                data-loaded={isLoaded || undefined}
                onLoad={(event) => {
                    const { naturalWidth, naturalHeight } = event.currentTarget;
                    setLoaded({ source, ratio: naturalWidth / naturalHeight });
                }}
                onError={() => setAttempt((value) => value + 1)}
            />
        </div>
    );
}
