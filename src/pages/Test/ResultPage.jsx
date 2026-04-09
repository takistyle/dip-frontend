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
  1: "Ликвидация бедности",
  3: "Здоровье и благополучие",
  4: "Качественное образование",
  5: "Гендерное равенство",
  6: "Чистая вода и санитария",
  7: "Доступная и чистая энергия",
  8: "Достойная работа и экономический рост",
  9: "Индустриализация, инновации и инфраструктура",
  10: "Уменьшение неравенства",
  12: "Ответственное потребление и производство",
  13: "Борьба с изменением климата",
  14: "Сохранение морских экосистем",
  15: "Сохранение экосистем суши",
  16: "Мир, правосудие и эффективные институты",
  17: "Партнёрство в интересах устойчивого развития",
};

const CHART_COLORS = ["#4F46E5", "#06B6D4", "#10B981", "#F59E0B", "#EF4444"];

const SCENARIO_LABELS = {
  0: "Base",
  1: "Optimistic",
  2: "Negative",
};

const SCENARIO_COLORS = {
  0: "#4F46E5",
  1: "#10B981",
  2: "#EF4444",
};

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
  const [recommendedSdgs, setRecommendedSdgs] = useState([]);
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
    console.log("NEWS API RAW:", res);

    const normalizedNews = Array.isArray(res)
      ? res
      : Array.isArray(res?.news)
      ? res.news
      : Array.isArray(res?.data?.news)
      ? res.data.news
      : Array.isArray(res?.result?.news)
      ? res.result.news
      : [];

    const normalizedRecommended = Array.isArray(res?.recommendedSdgs)
      ? res.recommendedSdgs
      : Array.isArray(res?.data?.recommendedSdgs)
      ? res.data.recommendedSdgs
      : Array.isArray(res?.result?.recommendedSdgs)
      ? res.result.recommendedSdgs
      : [];

    console.log("normalizedNews:", normalizedNews);
    console.log("normalizedRecommended:", normalizedRecommended);

    setNewsData(normalizedNews);
    setRecommendedSdgs(normalizedRecommended);
  } catch (err) {
    console.error("NEWS ERROR:", err);
    setNewsError(err?.message || "Ошибка загрузки новостей");
    setNewsData([]);
    setRecommendedSdgs([]);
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

  const groupedForecastCharts = useMemo(() => {
    const labels = Array.isArray(forecastData?.labels) ? forecastData.labels : [];
    const series = Array.isArray(forecastData?.series) ? forecastData.series : [];

    if (!labels.length || !series.length) return [];

    const grouped = {};

    series.forEach((item) => {
      const sdgCode = item?.sdgCode;
      if (!sdgCode) return;

      if (!grouped[sdgCode]) {
        grouped[sdgCode] = [];
      }

      grouped[sdgCode].push(item);
    });

    return Object.entries(grouped).map(([sdgCode, sdgSeries]) => {
      const chartData = labels.map((year, index) => {
        const row = { year };

        sdgSeries.forEach((item) => {
          const scenarioKey = `scenario_${item.scenario}`;
          row[scenarioKey] = item?.points?.[index] ?? item?.startValue ?? 0;
        });

        return row;
      });

      return {
        sdgCode: Number(sdgCode),
        sdgLabel: SDG_LABELS[sdgCode] || `SDG ${sdgCode}`,
        series: [...sdgSeries].sort((a, b) => a.scenario - b.scenario),
        chartData,
      };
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
              Дата: {new Date().toLocaleDateString()} • Средний уровень по ЦУР: {averageSdg}%
            </p>
          </div>

          <button className="result-btn" onClick={refreshAll}>
            Обновить
          </button>
        </div>

        <div className="result-grid">
          <div className="result-section">
            <h3 className="result-section-title">Краткая сводка</h3>
            <div className="section-box">
              <ul className="reco-list">
                <li>Company ID: {resolvedCompanyId}</li>
                <li>Локальный результат: {score} / {maxScore}</li>
                <li>Процент по тесту: {percent}%</li>
                <li>Средний уровень по ЦУР: {averageSdg}%</li>
                <li>Количество направлений ЦУР: {sdgData.length}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="result-section chart-section">
          <h3 className="result-section-title">Результаты по направлениям ЦУР</h3>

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
 
  
        <div className="result-section">
          <h3 className="result-section-title">Новости и события</h3>

          {loadingNews ? (
            <div className="section-box">Загружаем новости...</div>
          ) : newsError ? (
            <div className="section-box result-error">{newsError}</div>
          ) : (
            <>
              {!newsData.length ? (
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

              {recommendedSdgs.length > 0 && (
                <div className="section-box recommended-box">
                  <h4 className="recommended-title">Рекомендуемые ЦУР</h4>

                  <div className="recommended-grid">
                    {recommendedSdgs.map((item, index) => (
                      <div key={`${item.sdgNumber}-${index}`} className="recommended-card">
                        <div className="recommended-card-top">
                          <span className="recommended-badge">ЦУР {item.sdgNumber}</span>
                        </div>

                        <div className="recommended-label">
                          {SDG_LABELS[item.sdgNumber] || `SDG ${item.sdgNumber}`}
                        </div>

                        <div className="recommended-stats">
                          <div>
                            <span className="recommended-key">Текущее:</span>{" "}
                            {Number(item.currentValue ?? 0).toFixed(2)}
                          </div>
                          <div>
                            <span className="recommended-key">Рекомендуемое:</span>{" "}
                            {Number(item.recommendedValue ?? 0).toFixed(2)}
                          </div>
                          <div>
                            <span className="recommended-key">Изменение:</span>{" "}
                            <span className="recommended-delta">
                              +{Number(item.delta ?? 0).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="result-section">
          <h3 className="result-section-title">Прогноз по годам</h3>

          {loadingForecast ? (
            <div className="section-box">Загружаем прогноз...</div>
          ) : forecastError ? (
            <div className="section-box result-error">{forecastError}</div>
          ) : !groupedForecastCharts.length ? (
            <div className="section-box">Прогноз пока недоступен.</div>
          ) : (
            <div className="forecast-grid">
              {groupedForecastCharts.map((chart) => (
                <div key={chart.sdgCode} className="forecast-card">
                  <div className="forecast-card-header">
                    <h4>ЦУР {chart.sdgCode}</h4>
                    <p>{chart.sdgLabel}</p>
                  </div>

                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chart.chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="year" />
                      <YAxis domain={[0, 1]} />
                      <Tooltip
                        formatter={(value, name) => [
                          Number(value).toFixed(3),
                          name === "scenario_0"
                            ? "Base"
                            : name === "scenario_1"
                            ? "Optimistic"
                            : "Negative",
                        ]}
                      />
                      <Legend
                        formatter={(value) =>
                          value === "scenario_0"
                            ? "Base"
                            : value === "scenario_1"
                            ? "Optimistic"
                            : "Negative"
                        }
                      />

                      {chart.series.map((item) => (
                        <Line
                          key={`${chart.sdgCode}-${item.scenario}`}
                          type="monotone"
                          dataKey={`scenario_${item.scenario}`}
                          name={SCENARIO_LABELS[item.scenario] || `Scenario ${item.scenario}`}
                          stroke={SCENARIO_COLORS[item.scenario] || "#4F46E5"}
                          strokeWidth={3}
                          dot={{ r: 4 }}
                          activeDot={{ r: 6 }}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="result-section">
          <h3 className="result-section-title">AI-анализ результатов</h3>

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
      </div>
    </div>
  );
}