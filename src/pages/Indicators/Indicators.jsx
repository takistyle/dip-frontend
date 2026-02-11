import { useState, useEffect, useMemo } from "react";
import "./Indicators.css";

export default function Indicators() {
  const [query, setQuery] = useState("");
  const [indicators] = useState([
    { id: 1, name: "Экологические показатели", count: 12, desc: "Охрана окружающей среды" },
    { id: 2, name: "Социальные показатели", count: 18, desc: "Здравоохранение и образование" },
    { id: 3, name: "Экономические показатели", count: 9, desc: "Рост и инвестиции" },
    { id: 4, name: "Управленческие показатели", count: 7, desc: "Эффективность и прозрачность" },
  ]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      },
      { threshold: 0.15 }
    );

    document.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return indicators;
    return indicators.filter((i) => i.name.toLowerCase().includes(q) || (i.desc || "").toLowerCase().includes(q));
  }, [query, indicators]);

  return (
    <div className="indicators-container">
      <div className="indicators-header" data-reveal>
        <h1 className="indicators-title">Показатели устойчивого развития</h1>
        <p className="indicators-description">Управляйте показателями и отслеживайте прогресс</p>
      </div>

      <div className="indicators-controls" data-reveal>
        <input
          className="indicators-search"
          placeholder="Поиск показателей..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Поиск показателей"
        />
      </div>

      <div className="indicators-grid">
        {filtered.map((item, index) => (
          <article
            key={item.id}
            className="indicator-card"
            data-reveal
            style={{ "--index": index }}
          >
            <div className="indicator-left">
              <div className="indicator-badge">{index + 1}</div>
              <h3 className="indicator-name">{item.name}</h3>
              <p className="indicator-desc">{item.desc}</p>
            </div>

            <div className="indicator-right">
              <div className="card-count">{item.count}</div>
              <button className="indicator-btn">Открыть</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}