import { useLocation, useNavigate } from "react-router-dom";
import "./ResultPage.css";

export default function ResultPage() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const percent = state?.percent || 0;
  const date = new Date().toLocaleDateString("ru-RU");

  // Симуляция данных по показателям
  const indicators = [
    { name: "P1", value: 85 },
    { name: "P2", value: 92 },
    { name: "P3", value: 78 },
    { name: "P4", value: 88 },
    { name: "P5", value: 65 },
  ];

  // Если percent не передан через навигацию — вычислим средний по показателям
  let computedPercent = state?.percent;
  if (!computedPercent) {
    const sum = indicators.reduce((s, i) => s + i.value, 0);
    computedPercent = Math.round(sum / indicators.length);
  }

  let conclusion = "На основе рассчитанных показателей можно определить текущее состояние бизнеса и зоны роста.";
  let recommendation = "Успех не за горами.";
  let statusClass = "bad";

  if (computedPercent >= 70) {
    statusClass = "good";
    conclusion = "Высокие показатели свидетельствуют об эффективности текущей стратегии развития.";
    recommendation = "Продолжайте в том же направлении и укрепляйте достигнутые результаты.";
  } else if (computedPercent >= 40) {
    statusClass = "medium";
    conclusion = "Показатели находятся на среднем уровне с потенциалом для улучшения.";
    recommendation = "Сосредоточьте внимание на критических областях развития.";
  }

  return (
    <div className="result-wrapper">
      <div className="result-header">
        <h1 className="result-header-title">Результаты тестирования</h1>
        <p className="result-header-date">Дата: {date}</p>
      </div>

      <div className="result-container">
        <div className={`result-score ${statusClass}`}>
          <div className="score-number">{computedPercent}%</div>
          <div className="score-text">
            {statusClass === "good" ? "Хорошо" : statusClass === "medium" ? "Средне" : "Низко"}
          </div>
        </div>
        {/* Общий вывод */}
        <section className="result-section">
          <h2 className="section-title">Общий вывод</h2>
          <div className="section-content conclusion-box">
            <p>{conclusion}</p>
          </div>
        </section>

        {/* Уровень по каждому показателю */}
        <section className="result-section">
          <h2 className="section-title">Уровень по каждому показателю</h2>
          <div className="section-content chart-box">
            <svg viewBox="0 0 350 200" className="chart-svg" role="img" aria-label="График показателей">
              {/* Grid */}
              <line x1="40" y1="160" x2="340" y2="160" className="grid-line" />
              <line x1="40" y1="130" x2="340" y2="130" className="grid-line" />
              <line x1="40" y1="100" x2="340" y2="100" className="grid-line" />
              <line x1="40" y1="70" x2="340" y2="70" className="grid-line" />
              <line x1="40" y1="40" x2="340" y2="40" className="grid-line" />

              {/* Y-axis labels */}
              <text x="30" y="165" className="chart-label">0</text>
              <text x="20" y="135" className="chart-label">25</text>
              <text x="20" y="105" className="chart-label">50</text>
              <text x="20" y="75" className="chart-label">75</text>
              <text x="20" y="45" className="chart-label">100</text>

              {/* Dynamic line */}
              {(() => {
                const gap = 50;
                const startX = 70;
                const points = indicators.map((ind, i) => `${startX + i * gap},${160 - (ind.value * 120) / 100}`).join(" ");
                return <polyline points={points} className="chart-line" />;
              })()}

              {/* Points with tooltips */}
              {indicators.map((ind, i) => {
                const x = 70 + i * 50;
                const y = 160 - (ind.value * 120) / 100;
                return (
                  <g key={i}>
                    <circle cx={x} cy={y} r="5" className="chart-point">
                      <title>{`${ind.name}: ${ind.value}%`}</title>
                    </circle>
                  </g>
                );
              })}

              {/* X-axis labels */}
              {indicators.map((ind, i) => (
                <text key={i} x={70 + i * 50} y="184" className="chart-label">
                  {ind.name}
                </text>
              ))}
            </svg>
          </div>
        </section>

        {/* Рекомендация */}
        <section className="result-section">
          <h2 className="section-title">Рекомендация</h2>
          <div className="section-content recommendation-box">
            <ul className="recommendation-list">
              <li>{recommendation}</li>
            </ul>
          </div>
        </section>

        {/* Кнопки действия */}
        <div className="result-actions">
          <button
            className="result-btn retry"
            onClick={() => navigate("/test")}
          >
            Пройти заново
          </button>
          <button
            className="result-btn profile"
            onClick={() => navigate("/profile")}
          >
            В профиль
          </button>
        </div>
      </div>
    </div>
  );
}
