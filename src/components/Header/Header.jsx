import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "react-i18next";
import "./Header.css";

/**
 * Header Component - Navigation and Authentication
 */
export default function Header() {
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  const currentLang = i18n.language?.slice(0, 2);

  return (
    <header className="header-top">
      <div className="header-inner">

        {/* Main Navigation Menu */}
        <nav className="main-nav">
          <NavLink to="/">{t("header.about")}</NavLink>
          <NavLink to="/indicators">{t("header.indicators")}</NavLink>
          <NavLink to="/dashboard">{t("header.dashboard")}</NavLink>
          <NavLink to="/test">{t("header.testing")}</NavLink>
          <NavLink to="/reports">{t("header.reports")}</NavLink>
          {user && <NavLink to="/profile">{t("header.profile")}</NavLink>}
        </nav>

        {/* Right Side */}
        <div className="header-sub">
          <div className="header-sub-inner">

            {/* Language Switcher */}
            <div className="lang-switcher">
              {["ru", "en", "kz"].map((lng) => (
                <button
                  key={lng}
                  onClick={() => changeLanguage(lng)}
                  className={`lang-btn${currentLang === lng ? " lang-btn--active" : ""}`}
                >
                  {lng.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="header-divider" />

            {/* Auth Buttons */}
            {!user ? (
              <>
                <Link to="/login" className="btn login">
                  {t("header.login")}
                </Link>
                <Link to="/register" className="btn register">
                  {t("header.register")}
                </Link>
              </>
            ) : (
              <button className="btn login" onClick={logout}>
                {t("header.logout")}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
