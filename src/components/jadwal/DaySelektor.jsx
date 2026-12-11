import { scheduleDays } from "./scheduleData";

export default function DaySelector({ activeDay, today, onDayChange }) {
    return (
        <nav className="schedule-week" aria-label="Hari tayang">
            {scheduleDays.map(({ key, name, short }) => (
                <button
                    key={key}
                    type="button"
                    aria-label={name}
                    aria-pressed={activeDay === key}
                    aria-current={today === key ? "date" : undefined}
                    onClick={() => onDayChange(key)}
                >
                    <span className="schedule-day-short" aria-hidden="true">{short}</span>
                    <span className="schedule-day-name" aria-hidden="true">{name}</span>
                </button>
            ))}
        </nav>
    );
}
