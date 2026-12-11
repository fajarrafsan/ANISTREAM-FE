import { ChevronRight, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import useWatchHistory from "../../hooks/useWatchHistory";

function playbackInfo({ durationSeconds, progressSeconds }) {
    if (!(durationSeconds > 0) || !Number.isFinite(progressSeconds)) return null;

    const percent = Math.round(Math.max(0, Math.min(100, (progressSeconds / durationSeconds) * 100)));
    const minutes = Math.ceil(Math.max(0, durationSeconds - progressSeconds) / 60);
    return { percent, remaining: minutes > 0 ? `${minutes} menit lagi` : "Selesai" };
}

export default function ContinueWatching() {
    const { isLoggedIn } = useAuth();
    const { continueWatching, continueLoading } = useWatchHistory();
    const episodes = continueWatching.filter(({ episodeId }) => episodeId).slice(0, 6);

    if (!isLoggedIn || continueLoading || episodes.length === 0) return null;

    return (
        <section className="home-resume" aria-labelledby="home-resume-heading">
            <div className="home-resume-head">
                <h2 id="home-resume-heading">Lanjutkan nonton</h2>
                <Link to="/profile" className="home-resume-all">Profil <ChevronRight size={16} aria-hidden="true" /></Link>
            </div>
            <ul className="home-resume-rail">
                {episodes.map((item) => {
                    const progress = playbackInfo(item);
                    return (
                        <li key={item.id ?? item.episodeId} className="home-resume-item">
                            <Link to={`/episode/${item.episodeId}`}>
                                <div className="home-resume-art">
                                    {item.poster && <img src={item.poster} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true; }} />}
                                    <span className="home-resume-play"><Play size={16} fill="currentColor" aria-hidden="true" /></span>
                                    {progress && <progress value={progress.percent} max={100} aria-label={`Progres ${item.title}`} />}
                                </div>
                                <div className="home-resume-copy">
                                    <h3 title={item.title}>{item.title}</h3>
                                    <p>{item.episodeTitle || "Episode"}{progress && ` · ${progress.remaining}`}</p>
                                </div>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
