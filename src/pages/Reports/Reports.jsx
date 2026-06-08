import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { getAllQuestionnaireResults, getQuestionnaireRecommendations } from "../../api/surveyApi";
import "./Reports.css";

export default function Reports() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadingReport, setLoadingReport] = useState(null); // id открываемого отчёта

  // IntersectionObserver для анимаций
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      },
      { threshold: 0.05 }
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [reports]);

  // Загрузка отчётов с API
  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAllQuestionnaireResults();
      // API может вернуть массив напрямую или { results: [] }
      const list = Array.isArray(data) ? data : Array.isArray(data?.results) ? data.results : [];
      setReports(list);
    } catch (err) {
      setError(err.message || "Ошибка загрузки отчётов");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Форматирование даты из ISO → DD.MM.YYYY
  function formatDate(dateStr) {
    if (!dateStr) return "—";
    try {
      return new Date(dateStr).toLocaleDateString("ru-RU");
    } catch {
      return dateStr;
    }
  }

  // Открыть детали отчёта — загружаем рекомендации и переходим на ResultPage
  async function handleOpen(report) {
    const id = report.questionnaire_id ?? report.id;
    setLoadingReport(id);
    try {
      const recommendations = await getQuestionnaireRecommendations(id);
      navigate("/test/result", {
        state: {
          submittedId: id,
          backendResult: report,
          recommendations,
          percent: report.percent ?? 0,
          score: report.score ?? 0,
          maxScore: report.max_score ?? 0,
        },
      });
    } catch (err) {
      // Если рекомендации не загрузились — всё равно открываем с тем что есть
      navigate("/test/result", {
        state: {
          submittedId: id,
          backendResult: report,
          percent: report.percent ?? 0,
          score: report.score ?? 0,
          maxScore: report.max_score ?? 0,
        },
      });
    } finally {
      setLoadingReport(null);
    }
  }

  return (
    <div className="reports-container">

      {/* HEADER */}
      <div className="reports-header" data-reveal>
        <h1 className="reports-title">{t("reports.title")}</h1>
        <p className="reports-description">{t("reports.desc")}</p>
      </div>

      {/* STATS */}
      <div className="reports-stats" data-reveal>
        <div className="stat-item">
          <span className="stat-number">{reports.length}</span>
          <span className="stat-label">{t("reports.totalLabel")}</span>
        </div>
      </div>

      {/* СОСТОЯНИЯ */}
      {loading && (
        <div className="reports-loading" data-reveal>
          <div className="reports-spinner" />
          <p>Загрузка отчётов...</p>
        </div>
      )}

      {!loading && error && (
        <div className="reports-error" data-reveal>
          <p>{error}</p>
          <button className="btn btn-create" onClick={fetchReports}>
            Попробовать снова
          </button>
        </div>
      )}

      {!loading && !error && reports.length === 0 && (
        <div className="reports-empty" data-reveal>
          <p>У вас пока нет пройденных тестов.</p>
          <button className="btn btn-create" onClick={() => navigate("/test")}>
            Пройти тест
          </button>
        </div>
      )}

      {/* СПИСОК ОТЧЁТОВ */}
      {!loading && !error && reports.length > 0 && (
        <div className="reports-list">
          {reports.map((report, index) => {
            const id = report.questionnaire_id ?? report.id ?? index + 1;
            const name = report.company_name
              ?? report.name
              ?? `Отчёт №${id}`;
            const date = formatDate(report.submitted_at ?? report.created_at);
            const lang = report.language ? `· ${report.language.toUpperCase()}` : "";
            const status = report.status ?? "";

            return (
              <div
                key={id}
                className="report-item"
                data-reveal
                style={{ "--index": index }}
                onClick={() => handleOpen(report)}
              >
                <div className="report-number">
                  {String(index + 1).padStart(2, "0")}
                </div>

                <div className="report-content">
                  <div className="report-name">{name}</div>
                  <div className="report-date">
                    {date} {lang}
                    {status && (
                      <span className={`report-status report-status--${status.toLowerCase()}`}>
                        {status}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  className="report-action"
                  onClick={(e) => { e.stopPropagation(); handleOpen(report); }}
                  disabled={loadingReport === id}
                >
                  <span>{loadingReport === id ? "..." : t("reports.openBtn")}</span>
                  {loadingReport !== id && <span className="arrow">→</span>}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}