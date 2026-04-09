import { useEffect, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import NewsFeed from "../../components/News/News";

/**
 * Home Page - MSI Style with Parallax & Modern Animations
 * Kazakhstan flag colors: Blue & Yellow
 */
export default function Home() {
  const { t } = useTranslation();

  const [scrollY, setScrollY] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = useCallback((e) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  }, []);

  // Setup parallax and reveal animations
  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    const observerOptions = {
      threshold: 0.2,
      rootMargin: "0px 0px -100px 0px",
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, observerOptions);

    document.querySelectorAll("[data-reveal]").forEach((el) => {
      observer.observe(el);
    });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, [handleMouseMove]);

  return (
    <>
      {/* HERO SECTION 1 - PARALLAX HERO */}
      <section className="hero-parallax hero-1" data-reveal>
        <div
          className="parallax-bg"
          style={{ transform: `translateY(${scrollY * 0.8}px)` }}
        ></div>

        <div className="parallax-elements">
          <div
            className="float-element elem-1"
            style={{
              transform: `translateY(${scrollY * 0.6}px) translateX(${
                (mousePos.x - window.innerWidth / 2) * 0.05
              }px)`,
            }}
          ></div>
          <div
            className="float-element elem-2"
            style={{
              transform: `translateY(${scrollY * 0.7}px) translateX(${
                (mousePos.x - window.innerWidth / 2) * 0.08
              }px)`,
            }}
          ></div>
          <div
            className="float-element elem-3"
            style={{
              transform: `translateY(${scrollY * 0.4}px) translateX(${
                (mousePos.x - window.innerWidth / 2) * 0.04
              }px)`,
            }}
          ></div>
        </div>

        <div className="hero-content-parallax">
          <h1 className="hero-title">
            {t("home.platformAlt")} <span className="accent-yellow">{t("home.title2")}</span>
          </h1>
          <p className="hero-subtitle">{t("home.subtitle")}</p>
        </div>
      </section>

      {/* PARALLAX SECTION 1 - STATISTICS */}
      <section className="parallax-stats" data-reveal>
        <div className="stats-grid">
          <div className="stat-card" data-reveal>
            <div className="stat-number">17</div>
            <p className="stat-label">{t("home.statGoals")}</p>
            <div className="stat-accent"></div>
          </div>

          <div className="stat-card" data-reveal>
            <div className="stat-number">169</div>
            <p className="stat-label">{t("home.statIndicators")}</p>
            <div className="stat-accent"></div>
          </div>

          <div className="stat-card" data-reveal>
            <div className="stat-number">2030</div>
            <p className="stat-label">{t("home.statDeadline")}</p>
            <div className="stat-accent"></div>
          </div>
        </div>

        <div className="stats-content-row">
          <div className="stat-image" data-reveal>
            <img
              src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&h=720&fit=crop"
              alt={t("home.dataAlt")}
            />
          </div>
          <div className="stat-text-card" data-reveal>
            <h3>{t("home.statsHighlightTitle")}</h3>
            <p>{t("home.statsHighlightDesc")}</p>
            <ul>
              <li>{t("home.statsHighlightBullet1")}</li>
              <li>{t("home.statsHighlightBullet2")}</li>
              <li>{t("home.statsHighlightBullet3")}</li>
            </ul>
          </div>
        </div>
      </section>

      {/* PARALLAX SECTION 2 - THREE PILLARS WITH ANIMATION */}
      <section className="pillars-parallax" data-reveal>
        <h2 className="section-title-dark">{t("home.threePillars")}</h2>

        <div className="pillars-animated">
          <div className="pillar-card pillar-1" data-reveal>
            <div className="pillar-icon">💰</div>
            <h3>{t("home.economy")}</h3>
            <p>{t("home.economyDesc")}</p>
            <div className="pillar-accent pillar-accent-1"></div>
          </div>

          <div className="pillar-card pillar-2" data-reveal>
            <div className="pillar-icon">🌱</div>
            <h3>{t("home.ecology")}</h3>
            <p>{t("home.ecologyDesc")}</p>
            <div className="pillar-accent pillar-accent-2"></div>
          </div>

          <div className="pillar-card pillar-3" data-reveal>
            <div className="pillar-icon">👥</div>
            <h3>{t("home.society")}</h3>
            <p>{t("home.societyDesc")}</p>
            <div className="pillar-accent pillar-accent-3"></div>
          </div>
        </div>
      </section>

      {/* SPLIT SECTION - TEXT + IMAGE WITH PARALLAX */}
      <section className="split-parallax" data-reveal>
        <div
          className="split-image"
          style={{ backgroundPosition: `center ${scrollY * 0.6}px` }}
        >
          <div className="split-overlay"></div>
          <img
            src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=600&fit=crop"
            alt={t("home.platformAlt")}
          />
        </div>

        <div className="split-content">
          <div className="split-content-inner" data-reveal>
            <div className="split-text">
              <h2>{t("home.aboutTitle", "О платформе")}</h2>
              <p>{t(
                "home.aboutDesc",
                "Единая система мониторинга для государства, бизнеса и общества. Аналитика, показатели и инструменты для долгосрочного развития."
              )}</p>
              <ul className="features-list">
                <li>{t("home.feature1", "Реальные данные в реальном времени")}</li>
                <li>{t("home.feature2", "Аналитика и прогнозирование")}</li>
                <li>{t("home.feature3", "Интерактивные дашборды")}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES ANIMATION SECTION */}
      <section className="features-animate" data-reveal>
        <div className="container">
          <h2 className="section-title">{t("home.keyFeatures")}</h2>

          <div className="features-showcase">
            <div className="feature-showcase-card" data-reveal>
              <div className="feature-showcase-icon">📊</div>
              <h3>{t("home.rtAnalytics")}</h3>
              <p>{t("home.rtAnalyticsDesc")}</p>
            </div>

            <div className="feature-showcase-card" data-reveal>
              <div className="feature-showcase-icon">🎯</div>
              <h3>{t("home.goalTracking")}</h3>
              <p>{t("home.goalTrackingDesc")}</p>
            </div>

            <div className="feature-showcase-card" data-reveal>
              <div className="feature-showcase-icon">📈</div>
              <h3>{t("home.dataViz")}</h3>
              <p>{t("home.dataVizDesc")}</p>
            </div>

            <div className="feature-showcase-card" data-reveal>
              <div className="feature-showcase-icon">🤝</div>
              <h3>{t("home.collab")}</h3>
              <p>{t("home.collabDesc")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* DATA FLOW SECTION WITH ANIMATION */}
      <section className="flow-animate" data-reveal>
        <div className="container">
          <h2 className="section-title">{t("home.dataFlow")}</h2>

          <div className="flow-steps">
            <div className="flow-step" data-reveal>
              <div className="flow-number">01</div>
              <h3>{t("home.stepCollect")}</h3>
              <p>{t("home.stepCollectDesc")}</p>
            </div>

            <div className="flow-arrow"></div>

            <div className="flow-step" data-reveal>
              <div className="flow-number">02</div>
              <h3>{t("home.stepAnalyze")}</h3>
              <p>{t("home.stepAnalyzeDesc")}</p>
            </div>

            <div className="flow-arrow"></div>

            <div className="flow-step" data-reveal>
              <div className="flow-number">03</div>
              <h3>{t("home.stepVisualize")}</h3>
              <p>{t("home.stepVisualizeDesc")}</p>
            </div>

            <div className="flow-arrow"></div>

            <div className="flow-step" data-reveal>
              <div className="flow-number">04</div>
              <h3>{t("home.stepAct")}</h3>
              <p>{t("home.stepActDesc")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* NEWS SECTION */}
      <section className="news-section" data-reveal>
        <div className="container">
          <NewsFeed />
        </div>
      </section>

      {/* CTA SECTION - MODERN GRADIENT */}
      <section className="cta-modern" data-reveal>
        <div className="cta-content">
          <h2>{t("home.ctaTitle")}</h2>
          <p>{t("home.ctaDesc")}</p>
          <button className="cta-button">{t("home.ctaBtn")}</button>
        </div>
        <div className="cta-glow"></div>
      </section>
    </>
  );
}
