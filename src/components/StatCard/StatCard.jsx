import { useState } from "react";
import "./StatCard.css";

export default function StatCard({ number, label, description }) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      className="stat-card-flip"
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
    >
      <div className={`stat-card-inner ${isFlipped ? "flipped" : ""}`}>
        {/* Фронт карточки */}
        <div className="stat-card-front">
          <div className="stat-number">{number}</div>
          <p className="stat-label">{label}</p>
          <div className="stat-accent"></div>
        </div>

        {/* Тыл карточки */}
        <div className="stat-card-back">
          <p className="stat-description">{description}</p>
        </div>
      </div>
    </div>
  );
}
