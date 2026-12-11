import { useEffect, useState } from "react";
import { CalendarDays, ChevronDown, RotateCw, Search, X } from "lucide-react";
import DaySelector from "../components/jadwal/DaySelektor";
import ScheduleCard from "../components/jadwal/Schedule";
import { scheduleDays } from "../components/jadwal/scheduleData";
import useSchedule from "../hooks/useSchedule";
import "../styles/schedule-page.css";

const emptyDay = [];
const dateFormat = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" });

function ScheduleSkeleton() {
    return (
        <ul className="schedule-list" aria-hidden="true">
            {Array.from({ length: 6 }, (_, index) => (
                <li key={index} className="schedule-item schedule-skeleton">
                    <div className="schedule-card">
                        <span className="schedule-skeleton-time" />
                        <div className="schedule-poster" />
                        <div><span className="schedule-skeleton-title" /><span className="schedule-skeleton-meta" /></div>
                    </div>
                </li>
            ))}
        </ul>
    );
}

export default function WeeklySchedulePage() {
    const [openedAt] = useState(() => new Date());
    const [now, setNow] = useState(openedAt.getTime());
    const today = scheduleDays[(openedAt.getDay() + 6) % 7].key;
    const [activeDay, setActiveDay] = useState(today);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const { schedule, loadedAt, loading, error, retry } = useSchedule();
    const currentTime = Math.max(now, loadedAt);
    const activeSchedule = schedule[activeDay] ?? emptyDay;
    const hasCountdown = activeSchedule.some(({ airsAt }) => airsAt !== null && airsAt > currentTime);
    const showStatus = activeSchedule.some(({ airsAt }) => airsAt !== null);

    useEffect(() => {
        if (!hasCountdown) return;
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, [hasCountdown]);

    const query = searchQuery.trim().toLocaleLowerCase("id-ID");
    const day = scheduleDays.find(({ key }) => key === activeDay);
    const filtered = activeSchedule.filter((anime) => {
        if (query && ![anime.title, ...anime.genres].some((text) => text.toLocaleLowerCase("id-ID").includes(query))) return false;
        const aired = anime.airsAt !== null && anime.airsAt <= currentTime;
        if (statusFilter === "airing") return aired;
        if (statusFilter === "upcoming") return Boolean(anime.time || (anime.airsAt !== null && !aired));
        return true;
    });

    function changeDay(key) {
        if (key === activeDay) return;
        setActiveDay(key);
        setNow(Date.now());
        setSearchQuery("");
        setStatusFilter("");
    }

    return (
        <div className="schedule-page">
            <div className="schedule-shell">
                <header className="schedule-heading">
                    <h1>Jadwal rilis anime</h1>
                    <p><CalendarDays size={16} aria-hidden="true" /> Hari ini, {dateFormat.format(openedAt)}</p>
                </header>
                <DaySelector activeDay={activeDay} today={today} onDayChange={changeDay} />
                <section className="schedule-results" aria-labelledby="schedule-day-title">
                    <header className="schedule-results-header">
                        <div className="schedule-day-heading">
                            <h2 id="schedule-day-title">{day.name}</h2>
                            {activeDay === today && <span>Hari ini</span>}
                        </div>
                        <div className="schedule-controls">
                            <div className="schedule-search" role="search" aria-label="Pencarian jadwal">
                                <Search size={16} aria-hidden="true" />
                                <input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} aria-label={`Cari anime hari ${day.name}`} placeholder="Cari judul atau genre" autoComplete="off" />
                                {searchQuery && (
                                    <button type="button" aria-label="Hapus pencarian" onClick={() => setSearchQuery("")}><X size={16} aria-hidden="true" /></button>
                                )}
                            </div>
                            {showStatus && (
                                <label className="schedule-filter">
                                    <select aria-label="Status tayang" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                                        <option value="">Semua status</option>
                                        <option value="airing">Tayang</option>
                                        <option value="upcoming">Terjadwal</option>
                                    </select>
                                    <ChevronDown size={15} aria-hidden="true" />
                                </label>
                            )}
                        </div>
                    </header>
                    <div className="schedule-result-meta">
                        <p role="status">{loading ? "Memuat jadwal…" : error ? "Jadwal gagal dimuat" : `${filtered.length} judul`}</p>
                        {filtered.some(({ time }) => time) && <p>Perkiraan jam tayang</p>}
                    </div>
                    <div aria-busy={loading}>
                        {loading ? <ScheduleSkeleton /> : error ? (
                            <div className="schedule-message">
                                <p role="alert">{error}</p>
                                <button type="button" onClick={retry}><RotateCw size={16} aria-hidden="true" /> Coba lagi</button>
                            </div>
                        ) : filtered.length ? (
                            <ul className="schedule-list">
                                {filtered.map((anime, index) => <ScheduleCard key={`${anime.animeId || anime.title}-${index}`} anime={anime} now={currentTime} />)}
                            </ul>
                        ) : (
                            <div className="schedule-message">
                                <p>{query || statusFilter ? "Tidak ada anime yang cocok." : `Belum ada jadwal untuk hari ${day.name}.`}</p>
                                {(query || statusFilter) && (
                                    <button type="button" onClick={() => { setSearchQuery(""); setStatusFilter(""); }}>Bersihkan filter</button>
                                )}
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}
