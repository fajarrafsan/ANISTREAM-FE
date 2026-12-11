import { Link } from "react-router-dom";
import BrandLogo from "../../components/brand/BrandLogo";

export default function HeaderLogo({ scrollToTop, mobileSearchOpen }) {
    if (mobileSearchOpen) return null;

    return (
        <Link to="/" onClick={scrollToTop} className="site-header-logo" aria-label="Rafsanime — kembali ke beranda">
            <BrandLogo />
        </Link>
    );
}
