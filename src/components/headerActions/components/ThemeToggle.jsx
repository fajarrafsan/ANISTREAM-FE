import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ isDark, toggleTheme }) {
    const Icon = isDark ? Sun : Moon;
    const label = isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap";

    return (
        <button type="button" onClick={toggleTheme} aria-label={label} title={label} className="site-header-icon-button site-header-theme">
            <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
        </button>
    );
}
