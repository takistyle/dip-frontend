import { useTranslation } from "react-i18next";
import "./Footer.css";

/**
 * Footer Component - Simple footer with site information and social links
 */
export default function Footer() {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { name: "GitHub", url: "https://github.com", icon: "github" },
    { name: "LinkedIn", url: "https://linkedin.com", icon: "linkedin" },
    { name: "Twitter", url: "https://twitter.com", icon: "twitter" },
    { name: "Facebook", url: "https://facebook.com", icon: "facebook" },
  ];

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          
          {/* About section */}
          <div className="footer-section">
            <h3>{t("footer.title")}</h3>
            <p>{t("footer.desc")}</p>
          </div>

          {/* Contacts */}
          <div className="footer-section">
            <h4>{t("footer.contacts")}</h4>
            <ul className="footer-links">
              <li>
                <a href="mailto:info@cdb-kz.org">info@cdb-kz.org</a>
              </li>
              <li>
                <a href="tel:+77172928808">+7 (717) 292-88-08</a>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div className="footer-section">
            <h4>{t("footer.follow")}</h4>
            <div className="social-links">
              {socialLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link"
                  title={link.name}
                  aria-label={link.name}
                >
                  {link.icon === "github" && <span>🐙</span>}
                  {link.icon === "linkedin" && <span>💼</span>}
                  {link.icon === "twitter" && <span>𝕏</span>}
                  {link.icon === "facebook" && <span>f</span>}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="footer-bottom">
          <p>
            &copy; {currentYear} {t("footer.rights")}
          </p>
        </div>
      </div>
    </footer>
  );
}
