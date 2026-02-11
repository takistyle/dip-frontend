import { useState, useEffect } from "react";
import "./Dashboard.css";

export default function Dashboard() {
  const [stats] = useState([
    { title: "Пользователи", value: 1280, trend: "+5%", label: "За месяц" },
    { title: "Отчёты", value: 45, trend: "+3%", label: "Активных" },
    { title: "Анализы", value: 23, trend: "+8%", label: "Выполнено" },
    { title: "Экспорты", value: 67, trend: "+2%", label: "Всего" },
  ]);

  const [activities] = useState([
    { id: 1, action: "Создан новый отчёт", date: "23.10.2025", type: "report" },
    { id: 2, action: "Проведён анализ данных", date: "22.10.2025", type: "analysis" },
    { id: 3, action: "Добавлен новый пользователь", date: "20.10.2025", type: "user" },
    { id: 4, action: "Экспорт данных завершён", date: "19.10.2025", type: "export" },
  ]);

  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll("[data-reveal]").forEach((el) => {
      observer.observe(el);
    });

    // Animate progress bar
    setTimeout(() => setProgress(75), 300);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header" data-reveal>
        <h1 className="dashboard-title">Панель управления</h1>
        <p className="dashboard-description">
          Мониторинг ключевых показателей и активности системы
        </p>
      </div>

      {/* Stats Grid */}
      <div className="dashboard-stats">
        {stats.map((item, index) => (
          <div 
            key={index} 
            className="stat-card"
            data-reveal
            style={{ "--index": index }}
          >
            <div className="stat-label">{item.title}</div>
            <div className="stat-value">{item.value.toLocaleString()}</div>
            <div className="stat-footer">
              <span className="stat-trend">{item.trend}</span>
              <span className="stat-sublabel">{item.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Activity Section */}
      <div className="activity-section" data-reveal>
        <h2 className="section-title">Последние действия</h2>
        
        <div className="activity-list">
          {activities.map((activity, index) => (
            <div 
              key={activity.id} 
              className="activity-item"
              data-reveal
              style={{ "--index": index }}
            >
              <div className="activity-content">
                <div className="activity-dot"></div>
                <div className="activity-text">{activity.action}</div>
              </div>
              <div className="activity-date">{activity.date}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Progress Section */}
      <div className="progress-section" data-reveal>
        <div className="progress-header">
          <h2 className="section-title">Прогресс выполнения целей</h2>
          <span className="progress-percentage">{progress}%</span>
        </div>
        
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        
        <div className="progress-footer">
          <span>Начало</span>
          <span>Завершение</span>
        </div>
      </div>
    </div>
  );
}