import { useState, useEffect } from "react";
import { useLocation, useMatch, Route, Routes } from "react-router-dom";

import Header from "./layout/headers/Header";
import Footer from "./layout/footer/Footer";

import HomePage from "./pages/home/HomePage";
import UnauthorizedPage from "./pages/unauthorized/Unauthorizedpage";
import RafsanimeProfilePage from "./pages/RafsanimeProfilePage";
import AnimeDetailsPage from "./pages/AnimeDetailsPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import BatchPage from "./pages/BatchPage";
import BatchDetailPage from "./pages/BatchDetailPage";
import { BatchPageSkeleton } from "./skeletons/batch/BatchListSkeleton";
import { BatchDetailPageSkeleton } from "./skeletons/batch/BatchDetailSkeleton";

import ProtectedRoute from "./components/ProtectedRoute";
import SiteMetadata from "./components/SiteMetadata";
import AuthModal from "./components/Auth/AuthModal";

import { ToastProvider } from "./context/ToastContext";
import AuthProvider from "./context/AuthContext";
import { AuthModalProvider } from "./context/AuthModalContext";
import { WishlistProvider } from "./context/WishlistContext";
import VideoPlayerPage from "./pages/VideoPlayerPage";
import MovieCatalogPage from "./pages/MovieKatalogPage";
import WeeklySchedulePage from "./pages/WeeklySchedulePage";
import SearchPage from "./pages/SearchPage";

export default function App() {
    return (
        <ToastProvider>
            <AuthProvider>
                <AuthModalProvider>
                    <WishlistProvider>
                        <AppContent />
                    </WishlistProvider>
                </AuthModalProvider>
            </AuthProvider>
        </ToastProvider>
    );
}

function AppContent() {
    const location = useLocation();

    const [searchQuery, setSearchQuery] = useState("");
    const [activeTab, setActiveTab] = useState("beranda");

    // Efek untuk menyelaraskan activeTab secara otomatis saat URL berubah
    useEffect(() => {
        const currentPath = location.pathname.split("/")[1] || "beranda";
        setActiveTab(currentPath);
    }, [location.pathname]);

    const isUnauthorized = /^\/(?:unauthorized|403)\/*$/i.test(location.pathname);

    const isProfile = location.pathname === "/profile";

    const isDetails = useMatch("/anime/detail/:slug");
    const isWatchPage = useMatch("/episode/:episodeId");

    // Halaman yang tidak memakai Header/Footer
    const hideLayout =
        isUnauthorized ||
        isDetails ||
        isWatchPage;

    return (
        <div className="min-h-screen bg-bg-primary text-text-primary overflow-x-hidden transition-colors duration-300">
            {!isDetails && <SiteMetadata />}

            {/* HEADER */}
            {!hideLayout && (
                <Header
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                />
            )}

            {/* MAIN */}
            <main
                className={
                    hideLayout
                        ? ""
                        : "pt-[60px] md:pt-[68px]"
                }
            >
                <Routes>
                    <Route
                        path="/"
                        element={<HomePage />}
                    />

                    {/* Publik: user membuka tautan dari email dalam keadaan belum login. */}
                    <Route
                        path="/reset-password"
                        element={<ResetPasswordPage />}
                    />

                    <Route
                        path="/unauthorized"
                        element={<UnauthorizedPage />}
                    />

                    <Route
                        path="/403"
                        element={<UnauthorizedPage />}
                    />

                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <RafsanimeProfilePage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/search"
                        element={
                            <ProtectedRoute>
                                <SearchPage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/catalog"
                        element={
                            <ProtectedRoute>
                                <MovieCatalogPage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/schedule"
                        element={
                            <ProtectedRoute>
                                <WeeklySchedulePage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/batch"
                        element={
                            <ProtectedRoute loadingFallback={<BatchPageSkeleton />}>
                                <BatchPage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/batch/:batchId"
                        element={
                            <ProtectedRoute loadingFallback={<BatchDetailPageSkeleton />}>
                                <BatchDetailPage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/anime/detail/:slug"
                        element={<AnimeDetailsPage />}
                    />

                    <Route
                        path="/episode/:episodeId"
                        element={
                            <ProtectedRoute>
                                <VideoPlayerPage />
                            </ProtectedRoute>
                        }
                    />
                </Routes>
            </main>

            {/* FOOTER */}
            {(!hideLayout || isDetails) && !isProfile && (
                <Footer />
            )}

            {/* AUTH MODAL */}
            {(!hideLayout || isDetails || isUnauthorized) && (
                <AuthModal />
            )}
        </div>
    );
}
