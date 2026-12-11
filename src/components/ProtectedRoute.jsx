import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, loadingFallback = null }) {
    const { isLoggedIn, isLoading } = useAuth();
    const { pathname, search, hash } = useLocation();

    // Tunggu dulu sampai auth selesai load dari localStorage
    if (isLoading) return loadingFallback;

    if (!isLoggedIn) return <Navigate to="/403" state={{ from: { pathname, search, hash } }} replace />;

    return children;
}
