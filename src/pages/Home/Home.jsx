import { useEffect, useState, useCallback } from "react";
import NewsFeed from "../../components/News/News";

/**
 * Home Page - MSI Style with Parallax & Modern Animations
 * Kazakhstan flag colors: Blue & Yellow
 */
export default function Home() {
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
            style={{ transform: `translateY(${scrollY * 0.6}px) translateX(${(mousePos.x - window.innerWidth / 2) * 0.05}px)` }}
          ></div>
          <div 
            className="float-element elem-2"
            style={{ transform: `translateY(${scrollY * 0.7}px) translateX(${(mousePos.x - window.innerWidth / 2) * 0.08}px)` }}
          ></div>
          <div 
            className="float-element elem-3"
            style={{ transform: `translateY(${scrollY * 0.4}px) translateX(${(mousePos.x - window.innerWidth / 2) * 0.04}px)` }}
          ></div>
        </div>

        <div className="hero-content-parallax">
          <h1 className="hero-title">
            Платформа <span className="accent-yellow">ЦУР</span>
          </h1>
          <p className="hero-subtitle">
            Мониторинг показателей устойчивого развития
          </p>
        </div>
      </section>

      {/* PARALLAX SECTION 1 - STATISTICS */}
      <section className="parallax-stats" data-reveal>
        <div className="stats-grid">
          <div className="stat-card" data-reveal>
            <div className="stat-number">17</div>
            <p className="stat-label">Целей ООН</p>
            <div className="stat-accent"></div>
          </div>
          <div className="stat-card" data-reveal>
            <div className="stat-number">169</div>
            <p className="stat-label">Показателей</p>
            <div className="stat-accent"></div>
          </div>
          <div className="stat-card" data-reveal>
            <div className="stat-number">2030</div>
            <p className="stat-label">Срок достижения</p>
            <div className="stat-accent"></div>
          </div>
          <div className="stat-image" data-reveal>
            <img 
              src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&h=500&fit=crop" 
              alt="Данные"
            />
          </div>
        </div>
      </section>

      {/* PARALLAX SECTION 2 - THREE PILLARS WITH ANIMATION */}
      <section className="pillars-parallax" data-reveal>
        <h2 className="section-title-dark">Три направления развития</h2>

        <div className="pillars-animated">
          <div className="pillar-card pillar-1" data-reveal>
            <div className="pillar-icon">💰</div>
            <h3>Экономика</h3>
            <p>Устойчивый рост и инновации для будущего</p>
            <div className="pillar-accent pillar-accent-1"></div>
          </div>
          <div className="pillar-card pillar-2" data-reveal>
            <div className="pillar-icon">🌱</div>
            <h3>Экология</h3>
            <p>Сохранение природных ресурсов планеты</p>
            <div className="pillar-accent pillar-accent-2"></div>
          </div>
          <div className="pillar-card pillar-3" data-reveal>
            <div className="pillar-icon">👥</div>
            <h3>Общество</h3>
            <p>Социальная справедливость и благополучие</p>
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
            alt="Платформа"
          />
        </div>
        <div className="split-content">
          <div className="split-text" data-reveal>
            <h2>О платформе</h2>
            <p>
              Единая система мониторинга для государства, бизнеса и общества. 
              Аналитика, показатели и инструменты для долгосрочного развития.
            </p>
            <ul className="features-list">
              <li>Реальные данные в реальном времени</li>
              <li>Аналитика и прогнозирование</li>
              <li>Интерактивные дашборды</li>
            </ul>
          </div>
        </div>
      </section>

      {/* FEATURES ANIMATION SECTION */}
      <section className="features-animate" data-reveal>
        <div className="container">
          <h2 className="section-title">Ключевые возможности</h2>

          <div className="features-showcase">
            <div className="feature-showcase-card" data-reveal>
              <div className="feature-showcase-icon">📊</div>
              <h3>Аналитика в реальном времени</h3>
              <p>Доступ к актуальной информации о показателях</p>
            </div>
            <div className="feature-showcase-card" data-reveal>
              <div className="feature-showcase-icon">🎯</div>
              <h3>Отслеживание целей</h3>
              <p>Мониторинг прогресса достижения ЦУР</p>
            </div>
            <div className="feature-showcase-card" data-reveal>
              <div className="feature-showcase-icon">📈</div>
              <h3>Визуализация данных</h3>
              <p>Интерактивные графики и диаграммы</p>
            </div>
            <div className="feature-showcase-card" data-reveal>
              <div className="feature-showcase-icon">🤝</div>
              <h3>Сотрудничество</h3>
              <p>Платформа для совместной работы</p>
            </div>
          </div>
        </div>
      </section>

      {/* DATA FLOW SECTION WITH ANIMATION */}
      <section className="flow-animate" data-reveal>
        <div className="container">
          <h2 className="section-title">Процесс данных</h2>

          <div className="flow-steps">
            <div className="flow-step" data-reveal>
              <div className="flow-number">01</div>
              <h3>Сбор</h3>
              <p>Сбор и валидация данных</p>
            </div>
            <div className="flow-arrow"></div>
            <div className="flow-step" data-reveal>
              <div className="flow-number">02</div>
              <h3>Анализ</h3>
              <p>Аналитическая обработка</p>
            </div>
            <div className="flow-arrow"></div>
            <div className="flow-step" data-reveal>
              <div className="flow-number">03</div>
              <h3>Визуализация</h3>
              <p>Представление данных</p>
            </div>
            <div className="flow-arrow"></div>
            <div className="flow-step" data-reveal>
              <div className="flow-number">04</div>
              <h3>Действие</h3>
              <p>Принятие решений</p>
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
          <h2>Начните мониторинг прямо сейчас</h2>
          <p>Присоединитесь к платформе устойчивого развития</p>
          <button className="cta-button">Начать сейчас</button>
        </div>
        <div className="cta-glow"></div>
      </section>
    </>
  );
}
