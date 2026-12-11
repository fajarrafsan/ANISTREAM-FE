export default function RecentActivitySkeleton() {
    return (
        <ul className="profile-activity-list" aria-hidden="true">
            {Array.from({ length: 3 }, (_, index) => (
                <li className="profile-activity-row" key={index}>
                    <div className="profile-shimmer size-9 shrink-0 rounded" />
                    <div className="profile-activity-copy">
                        <div className="profile-shimmer h-3 w-3/4 rounded" />
                        <div className="profile-shimmer h-2 w-1/2 rounded" />
                    </div>
                </li>
            ))}
        </ul>
    );
}
