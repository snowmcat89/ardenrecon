import { useState, useRef, useCallback } from "react"
import './Header.css'
import "@fontsource-variable/inter";
import LocationNotice from '../LocationNotice/LocationNotice';
import "@fontsource-variable/space-grotesk";

import { Link } from "react-router-dom";

const NOTICES = {
  home:      { title: "Welcome Home", text: "Quick updates appear here.",      storageKey: "notice-home" },
  utilities: { title: "Your tools",   text: "Recon, CVE and Dorks live here.", storageKey: "notice-utilities" },
  about:     { title: "About",        text: "What this project is about.",     storageKey: "notice-about" },
};

function Header () {
    const [isUtilityButtonClicked, SetUtilityButton] = useState(false);
    const [noticeTarget, setNoticeTarget] = useState("utilities"); // "home" | "utilities" | "about" | null

    const itemRefs = useRef({});
    const getAnchor = useCallback(() => itemRefs.current[noticeTarget], [noticeTarget]);

    return (
        <header className="hdr">
        <Link to="/" className="logo">
            <span className="logo-mark" aria-hidden="true"></span>
            <span className="logo-name">Ardenrecon</span>   {/* your project name */}
        </Link>
        <nav className="main-nav">
            <ul className="inside_headers">
                <li ref={el => (itemRefs.current.home = el)}>
                    <Link to="/">Home</Link>
                </li>

                <li className="Utilities-dropdown" ref={el => (itemRefs.current.utilities = el)}>
                    <button type="button" aria-expanded={isUtilityButtonClicked}
                    onClick={() => SetUtilityButton(!isUtilityButtonClicked)}>
                            Utilities <span>{isUtilityButtonClicked ? '▲' : '▼'}</span>
                    </button>
                    {isUtilityButtonClicked && (
                    <div className="columen-wrapper">
                        <ul>
                            <li> <Link to="/dashboard"><img src="" alt="" /> Dashboard </Link></li>
                            <li> <Link to="/cve"><img src="" alt="" /> CVE Intelligence </Link></li>
                            <li> <Link to="/dork"><img src="" alt="" /> Google Dork </Link></li>
                            <li> <Link to="/recon"><img src="" alt="" /> Domain Recon</Link></li>
                            <li> <Link to="/surface"><img src="" alt="" /> Attack Surface</Link></li>
                            <li>< Link to="/reports"><img src="" alt="" /> Reports </Link></li>
                            <li>< Link to="/settings"><img src="" alt="" /> Settings </Link></li>
                        </ul>
                    </div>
                    )}
                </li>

                <li ref={el => (itemRefs.current.about = el)}>
                    <Link to="/About">About</Link>
                </li>
            </ul>
        </nav>

        {noticeTarget && !(noticeTarget === "utilities" && isUtilityButtonClicked) && (
            <LocationNotice
                key={noticeTarget}
                getAnchor={getAnchor}
                {...NOTICES[noticeTarget]}
            />
        )}
        </header>
    )
}

export default Header;