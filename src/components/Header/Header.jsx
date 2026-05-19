import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "react-i18next";
import { isAdminUser } from "../../utils/auth";
import "./Header.css";

/**
 * Header Component - Navigation and Authentication
 */
export default function Header() {
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const [langOpen, setLangOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const langRef = useRef(null);
  const menuRef = useRef(null);

  const languageOptions = [
    { code: "ru", label: "Русский" },
    { code: "kz", label: "Қазақша" },
    { code: "en", label: "English" },
  ];

  const currentLang = i18n.language?.slice(0, 2) || "ru";
  const adminLabelByLang = {
    ru: "Админ-панель",
    en: "Admin panel",
    kz: "Әкімші панелі",
  };

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    setLangOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (langRef.current && !langRef.current.contains(event.target)) {
        setLangOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentLanguageLabel = languageOptions.find((item) => item.code === currentLang)?.label || "Русский";
  const isAdmin = isAdminUser(user);
  const adminLabel = adminLabelByLang[currentLang] || adminLabelByLang.ru;

  return (
    <header className="header-top">
      <div className="header-inner">

        {/* Hamburger Menu Button - Mobile Only */}
        <button 
          className="hamburger-menu" 
          ref={menuRef}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Открыть меню"
          aria-expanded={mobileMenuOpen}
        >
          <span className={`hamburger-line ${mobileMenuOpen ? 'open' : ''}`}></span>
          <span className={`hamburger-line ${mobileMenuOpen ? 'open' : ''}`}></span>
          <span className={`hamburger-line ${mobileMenuOpen ? 'open' : ''}`}></span>
        </button>

        {/* Main Navigation Menu */}
        <nav className={`main-nav ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <NavLink to="/" onClick={() => setMobileMenuOpen(false)}>{t("header.about")}</NavLink>
          <NavLink to="/test" onClick={() => setMobileMenuOpen(false)}>{t("header.testing")}</NavLink>
          <NavLink to="/reports" onClick={() => setMobileMenuOpen(false)}>{t("header.reports")}</NavLink>
          {user && <NavLink to="/profile" onClick={() => setMobileMenuOpen(false)}>{t("header.profile")}</NavLink>}
          {user && <NavLink to="/settings" onClick={() => setMobileMenuOpen(false)}>{t("header.settings")}</NavLink>}
          {isAdmin && <NavLink to="/admin" onClick={() => setMobileMenuOpen(false)}>{adminLabel}</NavLink>}
        </nav>

        {/* Right Side */}
        <div className="header-sub">
          <div className="header-sub-inner">

            {/* Language Switcher */}
            <div className="lang-switcher" ref={langRef}>
              <button
                type="button"
                className="lang-select lang-button"
                onClick={() => setLangOpen((prev) => !prev)}
                aria-expanded={langOpen}
                aria-label="Выберите язык"
              >
                {currentLanguageLabel}
                <span className="lang-arrow" />
              </button>

              {langOpen && (
                <ul className="lang-menu" role="listbox">
                  {languageOptions.map((lang) => (
                    <li
                      key={lang.code}
                      role="option"
                      aria-selected={currentLang === lang.code}
                      className={`lang-menu-item ${currentLang === lang.code ? "active" : ""}`}
                      onClick={() => changeLanguage(lang.code)}
                      onKeyPress={(event) => {
                        if (event.key === "Enter") changeLanguage(lang.code);
                      }}
                      tabIndex={0}
                    >
                      {lang.label}
                    </li>
                  ))}
                </ul>
              )}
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
