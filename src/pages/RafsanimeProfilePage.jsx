import { useRef, useState } from "react";
import CurrentlyWatching from "../components/profile/CurrentlyWatching";
import RecentActivity from "../components/profile/RecentActivity";
import Wishlist from "../components/profile/Wishlist";
import ProfileHeader from "../components/profile/profileHeader/ProfileHeader";
import ChangePassword from "../components/profile/ChangePassword";
import { useWishlist } from "../context/WishlistContext";
import useWatchHistory from "../hooks/useWatchHistory";
import useRecentActivity from "../hooks/useRecentActivity";
import "../styles/profile-dashboard.css";

const tabs = [
    { id: "overview", label: "Ringkasan" },
    { id: "watching", label: "Riwayat" },
    { id: "wishlist", label: "Wishlist" },
    { id: "activity", label: "Aktivitas" },
    { id: "settings", label: "Akun", accessibleLabel: "Pengaturan akun" },
];

export default function RafsanimeProfilePage() {
    const { wishlistItems, loadingItems, removeWishlist, isLoading } = useWishlist();
    const { history, historyLoading, continueWatching, continueLoading } = useWatchHistory();
    const { recentWatched, recentWishlist, loading: recentLoading } = useRecentActivity();
    const [activeTab, setActiveTab] = useState("overview");
    const tabRefs = useRef({});
    const counts = {
        watching: historyLoading ? null : history.length,
        wishlist: loadingItems ? null : wishlistItems.length,
    };

    function openTab(id) {
        setActiveTab(id);
        tabRefs.current[id]?.focus();
    }

    function handleTabKey(event, index) {
        const last = tabs.length - 1;
        const targets = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + last) % tabs.length, Home: 0, End: last };
        if (!Object.hasOwn(targets, event.key)) return;
        event.preventDefault();
        openTab(tabs[targets[event.key]].id);
    }

    const watchProps = { shows: history, loading: historyLoading };
    const wishlistProps = { wishlist: wishlistItems, loading: loadingItems, onRemove: removeWishlist, isRemoving: isLoading };
    const activityProps = { recentWatched, recentWishlist, loading: recentLoading };
    const panels = {
        overview: (
            <div className="profile-overview">
                <div className="profile-overview-main">
                    <CurrentlyWatching
                        {...watchProps}
                        continueShows={continueWatching}
                        continueLoading={continueLoading}
                        compact
                        onViewAll={() => openTab("watching")}
                    />
                    <Wishlist {...wishlistProps} compact onViewAll={() => openTab("wishlist")} />
                </div>
                <RecentActivity {...activityProps} compact onViewAll={() => openTab("activity")} />
            </div>
        ),
        watching: <CurrentlyWatching {...watchProps} />,
        wishlist: <Wishlist {...wishlistProps} />,
        activity: <RecentActivity {...activityProps} />,
        settings: <ChangePassword />,
    };

    return (
        <div className="profile-dashboard">
            <div className="profile-dashboard-shell">
                <ProfileHeader />
                <div className="profile-tabs" role="tablist" aria-label="Bagian profil">
                    {tabs.map(({ id, label, accessibleLabel }, index) => (
                        <button
                            key={id}
                            id={`profile-tab-${id}`}
                            ref={(node) => { tabRefs.current[id] = node; }}
                            type="button"
                            role="tab"
                            aria-label={accessibleLabel}
                            aria-selected={activeTab === id}
                            aria-controls={`profile-panel-${id}`}
                            tabIndex={activeTab === id ? 0 : -1}
                            onClick={() => setActiveTab(id)}
                            onKeyDown={(event) => handleTabKey(event, index)}
                        >
                            {label}
                            {counts[id] > 0 && <span aria-hidden="true">{counts[id]}</span>}
                        </button>
                    ))}
                </div>

                {tabs.map(({ id }) => (
                    <div
                        key={id}
                        id={`profile-panel-${id}`}
                        role="tabpanel"
                        aria-labelledby={`profile-tab-${id}`}
                        hidden={activeTab !== id}
                        tabIndex={activeTab === id ? 0 : -1}
                    >
                        {activeTab === id && panels[id]}
                    </div>
                ))}
            </div>
        </div>
    );
}
