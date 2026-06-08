import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import "./SDGCarousel.css";

export default function SDGCarousel() {
  const { t, i18n } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);

  const goals = t("home.sdgGoals", { returnObjects: true }) || [];

  useEffect(() => {
    if (goals.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % goals.length);
    }, 6000); // Смена каждые 6 секунд

    return () => clearInterval(interval);
  }, [goals.length]);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + goals.length) % goals.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % goals.length);
  };

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  if (goals.length === 0) return null;

  const getPrevIndex = () => (currentIndex - 1 + goals.length) % goals.length;
  const getNextIndex = () => (currentIndex + 1) % goals.length;

  const prevGoal = goals[getPrevIndex()];
  const currentGoal = goals[currentIndex];
  const nextGoal = goals[getNextIndex()];

  return (
    <section className="sdg-carousel" data-reveal>
      <div className="container">
        <h2 className="carousel-title">{t("home.sdgCarousel")}</h2>

        <div className="carousel-wrapper">
          <button
            className="carousel-arrow carousel-arrow-prev"
            onClick={goToPrevious}
            aria-label="Previous goal"
          >
            ‹
          </button>

          <div className="carousel-track">
            {/* Left card */}
            <div className="carousel-card carousel-card-prev">
              <div className={`goal-card goal-${prevGoal.number}`}>
                <div className="goal-number">{prevGoal.number}</div>
                <h3 className="goal-title">{prevGoal.title}</h3>
              </div>
            </div>

            {/* Center card */}
            <div className="carousel-card carousel-card-center">
              <div className={`goal-card goal-card-active goal-${currentGoal.number}`}>
                <div className="goal-number">{currentGoal.number}</div>
                <h3 className="goal-title">{currentGoal.title}</h3>
                <p className="goal-description">{currentGoal.description}</p>
              </div>
            </div>

            {/* Right card */}
            <div className="carousel-card carousel-card-next">
              <div className={`goal-card goal-${nextGoal.number}`}>
                <div className="goal-number">{nextGoal.number}</div>
                <h3 className="goal-title">{nextGoal.title}</h3>
              </div>
            </div>
          </div>

          <button
            className="carousel-arrow carousel-arrow-next"
            onClick={goToNext}
            aria-label="Next goal"
          >
            ›
          </button>
        </div>

        <div className="carousel-counter">
          <span className="current">{currentIndex + 1}</span>
          <span className="separator">/</span>
          <span className="total">{goals.length}</span>
        </div>
      </div>
    </section>
  );
}
