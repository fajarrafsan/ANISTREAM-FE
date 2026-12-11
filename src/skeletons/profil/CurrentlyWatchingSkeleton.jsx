export default function CurrentlyWatchingSkeleton({ compact = false }) {
    return (
        <ul className={compact ? "profile-watch-preview" : "profile-watch-grid"} aria-hidden="true">
            {Array.from({ length: 3 }, (_, index) => {
                const variant = compact ? index === 0 ? " profile-watch-feature" : " profile-watch-quick" : "";
                return (
                    <li className={`profile-watch-card${variant}`} key={index}>
                        <div className="profile-watch-link">
                            <div className="profile-watch-cover profile-shimmer" />
                            <div className="profile-watch-body grid gap-2">
                                <div className="profile-shimmer h-4 w-3/4 rounded" />
                                <div className="profile-shimmer h-3 w-1/2 rounded" />
                                <div className="profile-shimmer h-1 w-full rounded" />
                            </div>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
