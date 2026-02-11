import { useState, useEffect } from "react";
import "./Reports.css";

export default function Reports() {
  const [reports, setReports] = useState([
    { id: 1, name: "Отчёт по продажам", date: "15.10.2025" },
    { id: 2, name: "Финансовый анализ", date: "20.10.2025" },
    { id: 3, name: "Показатели устойчивости", date: "12.10.2025" },
  ]);

  const [newReport, setNewReport] = useState("");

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

    return () => observer.disconnect();
  }, [reports]);

  const handleCreateReport = () => {
    if (!newReport.trim()) return;

    const newEntry = {
      id: Date.now(),
      name: newReport,
      date: new Date().toLocaleDateString("ru-RU"),
    };

    setReports([newEntry, ...reports]);
    setNewReport("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleCreateReport();
    }
  };

  const handleAnalyze = () => {
    alert("Выполнен анализ данных отчётов");
  };

  const handleExport = () => {
    alert("Отчёты успешно экспортированы");
  };

  return (
    <div className="reports-container">
      <div className="reports-header" data-reveal>
        <h1 className="reports-title">Управление отчётами</h1>
        <p className="reports-description">
          Создание, анализ и экспорт отчётов по устойчивому развитию
        </p>
      </div>

      <div className="reports-controls" data-reveal>
        <div className="input-wrapper">
          <input
            type="text"
            placeholder="Название отчёта"
            value={newReport}
            onChange={(e) => setNewReport(e.target.value)}
            onKeyPress={handleKeyPress}
            className="report-input"
          />
          <button 
            onClick={handleCreateReport} 
            className="btn btn-create"
            disabled={!newReport.trim()}
          >
            Создать
          </button>
        </div>

        <div className="action-buttons">
          <button onClick={handleAnalyze} className="btn btn-action">
            Анализ
          </button>
          <button onClick={handleExport} className="btn btn-action">
            Экспорт
          </button>
        </div>
      </div>

      <div className="reports-stats" data-reveal>
        <div className="stat-item">
          <span className="stat-number">{reports.length}</span>
          <span className="stat-label">Всего отчётов</span>
        </div>
      </div>

      <div className="reports-list">
        {reports.map((report, index) => (
          <div 
            key={report.id} 
            className="report-item"
            data-reveal
            style={{ "--index": index }}
          >
            <div className="report-number">{String(index + 1).padStart(2, '0')}</div>
            <div className="report-content">
              <div className="report-name">{report.name}</div>
              <div className="report-date">{report.date}</div>
            </div>
            <button className="report-action">
              <span>Открыть</span>
              <span className="arrow">→</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}