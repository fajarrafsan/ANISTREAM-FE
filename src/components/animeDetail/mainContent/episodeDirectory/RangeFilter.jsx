import { ChevronDown } from "lucide-react";

export default function RangeFilter({ options, selected, onChange }) {
    return (
        <label className="detail-episode-select">
            <span className="sr-only">Pilih rentang episode</span>
            <select value={selected} onChange={(event) => onChange(Number(event.target.value))}>
                {options.map(({ start, label }) => (
                    <option key={start} value={start}>{label}</option>
                ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
        </label>
    );
}
