import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  getSdgResultsByCompanyId,
  getNewsByCompanyId,
  getForecastByCompanyId,
  getAiAnalysisByCompanyId,
} from "../../api/surveyApi";
import "./ResultPage.css";

const SDG_LABELS = {
  5: "Гендерное равенство",
  7: "Доступная и чистая энергия",
  8: "Достойная работа и экономический рост",
  12: "Ответственное потребление и производство",
  13: "Борьба с изменением климата",
};

const CHART_COLORS = ["#4F46E5", "#06B6D4", "#10B981", "#F59E0B", "#EF4444"];

export default function ResultPage() {
  const location = useLocation();

  const {
    score = 0,
    maxScore = 0,
    percent = 0,
    payload = null,
    companyId,
  } = location.state || {};

  const resolvedCompanyId = companyId || payload?.company_id || 1;

  const [sdgData, setSdgData] = useState([]);
  const [loadingSdg, setLoadingSdg] = useState(true);
  const [sdgError, setSdgError] = useState("");

  const [newsData, setNewsData] = useState([]);
  const [loadingNews, setLoadingNews] = useState(true);
  const [newsError, setNewsError] = useState("");

  const [forecastData, setForecastData] = useState({ labels: [], series: [] });
  const [loadingForecast, setLoadingForecast] = useState(true);
  const [forecastError, setForecastError] = useState("");

  const [aiAnalysis, setAiAnalysis] = useState("");
  const [loadingAi, setLoadingAi] = useState(true);
  const [aiError, setAiError] = useState("");

  const fetchSdgResults = useCallback(async () => {
    try {
      setLoadingSdg(true);
      setSdgError("");

      const res = await getSdgResultsByCompanyId(resolvedCompanyId);

      const normalized = Array.isArray(res)
        ? res.map((item) => ({
            ...item,
            label: SDG_LABELS[item.sdgNumber] || `SDG ${item.sdgNumber}`,
            percentValue: Number((item.value * 100).toFixed(1)),
          }))
        : [];

      setSdgData(normalized);
    } catch (err) {
      console.error(err);
      setSdgError(err?.message || "Ошибка загрузки диаграммы");
      setSdgData([]);
    } finally {
      setLoadingSdg(false);
    }
  }, [resolvedCompanyId]);
    const fetchNews = useCallback(async () => {
  try {
    setLoadingNews(true);
    setNewsError("");

    const res = await getNewsByCompanyId(resolvedCompanyId);
    setNewsData(Array.isArray(res) ? res : []);
  } catch (err) {
    console.error(err);
    setNewsError(err?.message || "Ошибка загрузки новостей");
    setNewsData([]);
  } finally {
    setLoadingNews(false);
  }
}, [resolvedCompanyId]);

  const fetchForecast = useCallback(async () => {
    try {
      setLoadingForecast(true);
      setForecastError("");

      const res = await getForecastByCompanyId(resolvedCompanyId);

      setForecastData({
        labels: Array.isArray(res?.labels) ? res.labels : [],
        series: Array.isArray(res?.series) ? res.series : [],
      });
    } catch (err) {
      console.error(err);
      setForecastError(err?.message || "Ошибка загрузки прогноза");
      setForecastData({ labels: [], series: [] });
    } finally {
      setLoadingForecast(false);
    }
  }, [resolvedCompanyId]);

  const fetchAiAnalysis = useCallback(async () => {
    try {
      setLoadingAi(true);
      setAiError("");

      const res = await getAiAnalysisByCompanyId(resolvedCompanyId, "ru");
      setAiAnalysis(res?.answer || "");
    } catch (err) {
      console.error(err);
      setAiError(err?.message || "Ошибка загрузки AI-анализа");
      setAiAnalysis("");
    } finally {
      setLoadingAi(false);
    }
  }, [resolvedCompanyId]);

  const refreshAll = useCallback(() => {
    fetchSdgResults();
    fetchNews();
    fetchForecast();
    fetchAiAnalysis();
  }, [fetchSdgResults, fetchNews, fetchForecast, fetchAiAnalysis]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const averageSdg = useMemo(() => {
    if (!sdgData.length) return 0;
    const sum = sdgData.reduce((acc, item) => acc + item.percentValue, 0);
    return Math.round(sum / sdgData.length);
  }, [sdgData]);

  const level = useMemo(() => {
    if (averageSdg >= 75) {
      return {
        label: "Высокий",
        hint: "Компания демонстрирует сильные практики устойчивого развития и может масштабировать достигнутые результаты.",
      };
    }

    if (averageSdg >= 45) {
      return {
        label: "Средний",
        hint: "У компании есть хороший фундамент, но отдельные направления требуют усиления и систематизации.",
      };
    }

    return {
      label: "Низкий",
      hint: "Необходимо начать с внедрения базовых политик, метрик и регулярной оценки показателей.",
    };
  }, [averageSdg]);

  const forecastChartData = useMemo(() => {
  const labels = Array.isArray(forecastData?.labels) ? forecastData.labels : [];
  const series = Array.isArray(forecastData?.series) ? forecastData.series : [];

  if (!labels.length || !series.length) return [];

  return labels.map((label, index) => {
    const row = { year: label };

    series.forEach((item, sIndex) => {
      row[item?.label || `series_${sIndex + 1}`] = item?.points?.[index] ?? 0;
    });

    return row;
  });
}, [forecastData]);

  if (loadingSdg) {
    return (
      <div className="result-wrapper">
        <div className="result-card">
          <div className="result-header">
            <div>
              <h1 className="result-title">Результаты тестирования</h1>
              <p className="result-subtitle">Загружаем данные...</p>
            </div>
          </div>

          <div className="result-skeleton">
            <div className="sk-line" />
            <div className="sk-box" />
            <div className="sk-line" />
            <div className="sk-line short" />
          </div>
        </div>
      </div>
    );
  }

  if (sdgError) {
    return (
      <div className="result-wrapper">
        <div className="result-card">
          <div className="result-header">
            <div>
              <h1 className="result-title">Результаты тестирования</h1>
              <p className="result-subtitle">Не удалось загрузить данные</p>
            </div>
            <button className="result-btn" onClick={refreshAll}>
              Обновить
            </button>
          </div>

          <div className="result-error">{sdgError}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="result-wrapper">
      <div className="result-card">
        <div className="result-header">
          <div>
            <h1 className="result-title">Результаты тестирования</h1>
            <p className="result-subtitle">
              Дата: {new Date().toLocaleDateString()} • Средний уровень по ЦУР:{" "}
              <b>{averageSdg}%</b> • {level.label}
            </p>
          </div>

          <button className="result-btn" onClick={refreshAll}>
            Обновить
          </button>
        </div>

        <div className="result-grid">
          <div className="result-section">
            <h3 className="section-title">Общий вывод</h3>
            <div className="section-box">
              <div className="pill">{level.label}</div>
              <div className="section-text">{level.hint}</div>
            </div>
          </div>

          <div className="result-section">
            <h3 className="section-title">Краткая сводка</h3>
            <div className="section-box">
              <ul className="reco-list">
                <li>Company ID: {resolvedCompanyId}</li>
                <li>Локальный результат: {score} / {maxScore}</li>
                <li>Процент по тесту: {percent}%</li>
                <li>Количество направлений ЦУР: {sdgData.length}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="result-section chart-section">
          <h3 className="section-title">Результаты по направлениям ЦУР</h3>

          <div className="sdg-cards-grid">
            {sdgData.map((item, index) => {
              const donutData = [
                { name: "result", value: item.percentValue },
                { name: "rest", value: Math.max(0, 100 - item.percentValue) },
              ];

              const color = CHART_COLORS[index % CHART_COLORS.length];

              return (
                <div key={item.sdgNumber} className="sdg-card">
                  <div className="sdg-card-top">
                    <div className="sdg-card-title">ЦУР {item.sdgNumber}</div>
                    <div className="sdg-card-percent">{item.percentValue}%</div>
                  </div>

                  <div className="sdg-card-label">{item.label}</div>

                  <div className="sdg-mini-donut">
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie
                          data={donutData}
                          dataKey="value"
                          cx="50%"
                          cy="50%"
                          innerRadius={62}
                          outerRadius={84}
                          startAngle={90}
                          endAngle={-270}
                          stroke="none"
                        >
                          <Cell fill={color} />
                          <Cell fill="#4b5563" />
                        </Pie>
                        <Tooltip formatter={(value) => `${value}%`} />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="sdg-donut-center">
                      <span className="sdg-donut-percent">{item.percentValue}%</span>
                      <span className="sdg-donut-caption">текущий уровень</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* БЛОК 2 */}
      <div className="result-section">
  <h3 className="section-title">Новости и события</h3>

  {loadingNews ? (
    <div className="section-box">Загружаем новости...</div>
  ) : newsError ? (
    <div className="section-box result-error">{newsError}</div>
  ) : !newsData.length ? (
    <div className="section-box">Новости пока отсутствуют.</div>
  ) : (
    <div className="news-list">
      {newsData.map((item, index) => (
        <div key={index} className="news-card">
          <div className="news-title">
            {item.newsTitle || "Без названия"}
          </div>

          <div className="news-meta">
            {item.pestelType && <span>{item.pestelType}</span>}
            {item.impactType && <span>{item.impactType}</span>}
            {typeof item.impactStrength === "number" && (
              <span>Сила влияния: {item.impactStrength}</span>
            )}
          </div>

          {Array.isArray(item.sdg) && item.sdg.length > 0 && (
            <div className="news-sdg">ЦУР: {item.sdg.join(", ")}</div>
          )}

          {item.titleEn && (
            <div className="section-text">
              <b>EN:</b> {item.titleEn}
            </div>
          )}

          {item.titleKz && (
            <div className="section-text">
              <b>KZ:</b> {item.titleKz}
            </div>
          )}

          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="news-link"
            >
              Открыть источник
            </a>
          )}
        </div>
      ))}
    </div>
  )}
</div>

        {/* БЛОК 3 */}
        <div className="result-section">
  <h3 className="section-title">Прогноз по годам</h3>

  {loadingForecast ? (
    <div className="section-box">Загружаем прогноз...</div>
  ) : forecastError ? (
    <div className="section-box result-error">{forecastError}</div>
  ) : !forecastChartData.length ? (
    <div className="section-box">Прогноз пока недоступен.</div>
  ) : (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={forecastChartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="year" />
          <YAxis />
          <Tooltip />
          <Legend />
          {forecastData.series.map((item, index) => (
            <Line
              key={item?.label || index}
              type="monotone"
              dataKey={item?.label || `series_${index + 1}`}
              stroke={CHART_COLORS[index % CHART_COLORS.length]}
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )}
</div>

        {/* БЛОК 4 */}
        <div className="result-section">
          <h3 className="section-title">AI-анализ результатов</h3>

          {loadingAi ? (
            <div className="section-box">Генерируем аналитический вывод...</div>
          ) : aiError ? (
            <div className="section-box result-error">{aiError}</div>
          ) : !aiAnalysis ? (
            <div className="section-box">AI-анализ пока недоступен.</div>
          ) : (
            <div className="section-box ai-analysis-box">
              <div className="ai-analysis-text">{aiAnalysis}</div>
            </div>
          )}
        </div>

        <div className="result-footer-note"></div>
      </div>
    </div>
  );
}