import "./Footer.css";

/**
 * Footer Component - Simple footer with site information and social links
 */
export default function Footer() {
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
          <div className="footer-section">
            <h3>Платформа ЦУР</h3>
            <p>
              Единая система мониторинга показателей устойчивого развития для государства, бизнеса и общества
            </p>
          </div>

          <div className="footer-section">
            <h4>Контакты</h4>
            <ul className="footer-links">
              <li>
                <a href="mailto:info@cdb-kz.org">info@cdb-kz.org</a>
              </li>
              <li>
                <a href="tel:+77172928808">+7 (717) 292-88-08</a>
              </li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Следите за нами</h4>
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

        <div className="footer-bottom">
          <p>
            &copy; {currentYear} Платформа ЦУР Казахстана. Все права защищены.
          </p>
        </div>
      </div>
    </footer>
  );
}