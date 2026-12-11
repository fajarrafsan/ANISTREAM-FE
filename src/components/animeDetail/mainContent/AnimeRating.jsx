import { LoaderCircle, Star } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { useAuthModalActions } from "../../../context/AuthModalContext";
import useAnimeRating from "../../../hooks/useAnimeRating";

const scores = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function AnimeRating({ animeId }) {
    const { isLoggedIn, isLoading } = useAuth();
    const { openModal } = useAuthModalActions();
    const { averageScore, count, userScore, loading, submitting, submitScore } = useAnimeRating(animeId);

    if (!animeId) return null;

    return (
        <section className="detail-rating" aria-labelledby="detail-rating-title">
            <div className="detail-rating-heading">
                <h2 id="detail-rating-title">Rating penonton</h2>
                {isLoggedIn && (
                    <p role="status">
                        {loading ? <><LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden="true" /> Memuat rating…</>
                            : averageScore != null ? <><Star size={15} aria-hidden="true" /> {Number(averageScore).toFixed(1)}/10 · {count} penilai</>
                            : "Belum ada penilaian"}
                    </p>
                )}
            </div>
            {isLoggedIn ? (
                <>
                    <div className="detail-rating-options" role="group" aria-label="Beri nilai 1 sampai 10">
                        {scores.map((score) => (
                            <button
                                key={score}
                                type="button"
                                disabled={submitting}
                                onClick={() => submitScore(score)}
                                aria-label={score === userScore ? `Hapus nilai ${score} dari 10` : `Beri nilai ${score} dari 10`}
                                aria-pressed={score === userScore}
                            >
                                {score}
                            </button>
                        ))}
                    </div>
                    {userScore && <p className="detail-caption">Nilaimu {userScore}/10. Pilih angka yang sama untuk membatalkan.</p>}
                </>
            ) : (
                <button className="detail-text-action" type="button" disabled={isLoading} onClick={() => openModal({ mode: "login" })}>
                    Masuk untuk menilai
                </button>
            )}
        </section>
    );
}
