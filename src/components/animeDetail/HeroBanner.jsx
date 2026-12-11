import { useState } from "react";
import { Clapperboard } from "lucide-react";

function Cover({ source }) {
    const [failed, setFailed] = useState(false);

    return (
        <div className="detail-cover" aria-hidden="true">
            {source && !failed
                ? <img src={source} alt="" width="200" height="300" onError={() => setFailed(true)} />
                : <Clapperboard size={30} strokeWidth={1.5} />}
        </div>
    );
}

function BannerArtwork({ banner, poster }) {
    const [usePoster, setUsePoster] = useState(!banner || banner === poster);
    const [failed, setFailed] = useState(false);
    const source = usePoster ? poster : banner;

    if (!source || failed) return null;
    return (
        <img
            className="detail-backdrop"
            src={source}
            alt=""
            aria-hidden="true"
            data-poster={usePoster || undefined}
            fetchPriority="high"
            onError={() => {
                if (usePoster) setFailed(true);
                else setUsePoster(true);
            }}
        />
    );
}

export default function HeroBanner({ anime, children }) {
    const poster = anime.poster || anime.coverImage?.extraLarge || anime.coverImage?.large;
    return (
        <section className="detail-hero" aria-labelledby="detail-title">
            <BannerArtwork banner={anime.bannerImage} poster={poster} />
            <div className="detail-shell detail-hero-inner">
                <Cover source={poster} />
                {children}
            </div>
        </section>
    );
}
