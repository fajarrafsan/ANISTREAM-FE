import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export default function HeroFilmstrip({ items, currentIndex, onSelect, onPrev, onNext, paused, onTogglePause }) {
    return (
        <div className="home-hero-navigation">
            <div className="home-hero-dots" role="group" aria-label="Pilih anime unggulan">
                {items.map((anime, index) => (
                    <button
                        key={anime.animeId ?? anime.id ?? index}
                        type="button"
                        onClick={() => onSelect(index)}
                        aria-label={`Tampilkan ${anime.title}`}
                        aria-current={index === currentIndex ? "true" : undefined}
                    >
                        <span aria-hidden="true" />
                    </button>
                ))}
            </div>
            <div className="home-hero-controls" role="group" aria-label="Kontrol anime unggulan">
                {onTogglePause && (
                    <button
                        type="button"
                        aria-label={paused ? "Lanjutkan putar otomatis" : "Jeda putar otomatis"}
                        onClick={onTogglePause}
                    >
                        {paused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}
                    </button>
                )}
                <button type="button" onClick={onPrev} aria-label="Slide sebelumnya"><ChevronLeft size={19} aria-hidden="true" /></button>
                <button type="button" onClick={onNext} aria-label="Slide berikutnya"><ChevronRight size={19} aria-hidden="true" /></button>
            </div>
        </div>
    );
}
