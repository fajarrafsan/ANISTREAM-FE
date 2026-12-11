import { useEffect, useState } from "react";
import { ArrowLeft, RotateCw } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import BrandLogo from "../components/brand/BrandLogo";
import HeroBanner from "../components/animeDetail/HeroBanner";
import TitleSection from "../components/animeDetail/mainContent/TitleSection";
import MainContent from "../components/animeDetail/mainContent/MainContent";
import TabsSection from "../components/animeDetail/tabsSection/TabsSection";
import useAnimeDetail from "../hooks/useDetailAnime";
import useComments from "../hooks/useComments";
import AnimeDetailSkeleton from "../skeletons/animeDetailsSkeleton/AnimeDetailSkeleton";
import { useAuth } from "../context/AuthContext";
import { getAnimeId } from "../utils/animeDetailUtils";
import SiteMetadata from "../components/SiteMetadata";
import "../styles/anime-detail.css";

function AnimeDetailContent({ anime }) {
    const [activeTab, setActiveTab] = useState("characters");
    const { isLoggedIn } = useAuth();
    const commentsApi = useComments(isLoggedIn ? getAnimeId(anime) : null);

    return (
        <>
            <HeroBanner anime={anime}>
                <TitleSection anime={anime} />
            </HeroBanner>
            <div className="detail-shell detail-content">
                <MainContent anime={anime} />
                <TabsSection anime={anime} activeTab={activeTab} onTabChange={setActiveTab} commentsApi={commentsApi} />
            </div>
        </>
    );
}

export default function AnimeDetailsPage() {
    const navigate = useNavigate();
    const { slug } = useParams();
    const { anime, loading, error, notFound, retry } = useAnimeDetail();

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [slug]);

    function handleBack() {
        if (window.history.state?.idx > 0) navigate(-1);
        else navigate("/");
    }

    return (
        <>
            <SiteMetadata anime={anime} loading={loading} error={error} notFound={notFound} />
            <div className="detail-page">
                <header className="detail-header">
                    <div className="detail-shell detail-header-row">
                        <button type="button" className="detail-inline-button" onClick={handleBack}>
                            <ArrowLeft size={18} aria-hidden="true" /> Kembali
                        </button>
                        <Link className="detail-brand-link" to="/" aria-label="Rafsanime — beranda"><BrandLogo /></Link>
                    </div>
                </header>
                {loading ? <AnimeDetailSkeleton /> : anime ? <AnimeDetailContent key={slug} anime={anime} /> : (
                    <section className="detail-shell detail-unavailable" aria-labelledby="detail-unavailable-heading">
                        <h1 id="detail-unavailable-heading">Detail anime belum tersedia</h1>
                        <p>{error || "Data anime belum bisa dimuat."}</p>
                        <button type="button" className="detail-inline-button" onClick={retry}>
                            <RotateCw size={16} aria-hidden="true" /> Coba lagi
                        </button>
                    </section>
                )}
            </div>
        </>
    );
}
