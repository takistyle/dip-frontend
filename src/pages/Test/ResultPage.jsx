import React, { useMemo } from "react";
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
import "./ResultPage.css";

const SDG_LABELS = {
  1: "Ликвидация бедности",
  2: "Ликвидация голода",
  3: "Здоровье и благополучие",
  4: "Качественное образование",
  5: "Гендерное равенство",
  6: "Чистая вода и санитария",
  7: "Доступная и чистая энергия",
  8: "Достойная работа и экономический рост",
  9: "Индустриализация, инновации и инфраструктура",
  10: "Уменьшение неравенства",
  11: "Устойчивые города и населённые пункты",
  12: "Ответственное потребление и производство",
  13: "Борьба с изменением климата",
  14: "Сохранение морских экосистем",
  15: "Сохранение экосистем суши",
  16: "Мир, правосудие и эффективные институты",
  17: "Партнёрство в интересах устойчивого развития",
};

const COLORS = ["#4F46E5", "#06B6D4", "#10B981", "#F59E0B", "#EF4444"];

function toPercent(value) {
  const num = Number(value);

  if (!Number.isFinite(num)) return 0;

  return num <= 1
    ? Number((num * 100).toFixed(1))
    : Number(num.toFixed(1));
}

function getRecommendationsObject(recommendations) {
  return recommendations || {};
}

function buildChartGroups(chart) {
  if (!chart?.labels?.length || !chart?.series?.length) return [];

  const grouped = {};

  chart.series.forEach((item) => {
    const sdg = item.sdgCode;

    if (!grouped[sdg]) {
      grouped[sdg] = [];
    }

    grouped[sdg].push(item);
  });

  return Object.entries(grouped).map(([sdgNumber, series]) => {
    const data = chart.labels.map((year, index) => {
      const point = { year };

      series.forEach((s) => {
        point[s.label] = toPercent(s.points[index]);
      });

      return point;
    });

    return {
      sdgNumber: Number(sdgNumber),
      data,
      series,
    };
  });
}

export default function ResultPage() {
  const location = useLocation();

  const {
    score = 0,
    maxScore = 0,
    percent = 0,
    payload = null,
    backendResult = null,
    submittedId = null,
    recommendations = null,
  } = location.state || {};

  const data = getRecommendationsObject(recommendations);

  const sdgData = useMemo(() => {
    if (Array.isArray(data.result) && data.result.length) {
      return data.result
        .map((item) => ({
          sdgNumber: Number(item.sdg_number),
          value: toPercent(item.value),
          label: SDG_LABELS[item.sdg_number] || `ЦУР ${item.sdg_number}`,
        }))
        .filter((item) => item.sdgNumber >= 1 && item.sdgNumber <= 17);
    }

    if (!payload?.answers?.length) return [];

    const grouped = {};

    payload.answers.forEach((answer) => {
      const sdg = Number(answer.sdg_number);

      if (!sdg || sdg > 17) return;

      if (!grouped[sdg]) {
        grouped[sdg] = {
          total: 0,
          max: 0,
        };
      }

      grouped[sdg].total += Number(answer.score) || 0;
      grouped[sdg].max += 5;
    });

    return Object.entries(grouped).map(([sdgNumber, item]) => ({
      sdgNumber: Number(sdgNumber),
      value: item.max
        ? Number(((item.total / item.max) * 100).toFixed(1))
        : 0,
      label: SDG_LABELS[sdgNumber] || `ЦУР ${sdgNumber}`,
    }));
  }, [data, payload]);

  const averageSdg = useMemo(() => {
    if (!sdgData.length) return percent || 0;

    const sum = sdgData.reduce((acc, item) => acc + item.value, 0);

    return Math.round(sum / sdgData.length);
  }, [sdgData, percent]);

  const categories = Array.isArray(data.categories) ? data.categories : [];

  const recommendedSdgs = Array.isArray(data.recommendedSdgs)
    ? data.recommendedSdgs
    : [];

  const news = Array.isArray(data.news) ? data.news : [];

  const chartGroups = useMemo(() => buildChartGroups(data.chart), [data.chart]);

  const aiAnswer = data.answer || "";

  const status = data.status || backendResult?.status || "unknown";

  return (
    <div className="result-wrapper">
      <div className="result-card">
        <div className="result-header">
          <div>
            <h1 className="result-title">Результаты тестирования</h1>

            <p className="result-subtitle">
              Заявка №{submittedId || data.questionnaire_id || "—"} • Статус:{" "}
              {status} • Средний уровень ЦУР: {averageSdg}%
            </p>
          </div>
        </div>

        <div className="result-grid">
          <div className="result-section">
            <h3 className="result-section-title">Краткая сводка</h3>

            <div className="section-box">
              <ul className="reco-list">
                <li>
                  Номер отправки: {submittedId || data.questionnaire_id || "—"}
                </li>
                <li>Статус обработки: {status}</li>
                <li>
                  Локальный результат: {score} / {maxScore}
                </li>
                <li>Процент по тесту: {percent}%</li>
                <li>Средний уровень по ЦУР: {averageSdg}%</li>
                <li>Количество направлений ЦУР: {sdgData.length}</li>
                <li>Количество категорий: {categories.length}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="result-section chart-section">
          <h3 className="result-section-title">Результаты по направлениям ЦУР</h3>

          {!sdgData.length ? (
            <div className="section-box">Результаты по ЦУР пока не получены.</div>
          ) : (
            <div className="sdg-cards-grid">
              {sdgData.map((item, index) => {
                const donutData = [
                  {
                    name: "result",
                    value: item.value,
                  },
                  {
                    name: "rest",
                    value: Math.max(0, 100 - item.value),
                  },
                ];

                const color = COLORS[index % COLORS.length];

                return (
                  <div key={item.sdgNumber} className="sdg-card">
                    <div className="sdg-card-top">
                      <div className="sdg-card-title">ЦУР {item.sdgNumber}</div>
                      <div className="sdg-card-percent">{item.value}%</div>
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
                            <Cell fill="#E5E7EB" />
                          </Pie>

                          <Tooltip formatter={(value) => `${value}%`} />
                        </PieChart>
                      </ResponsiveContainer>

                      <div className="sdg-donut-center">
                        <span className="sdg-donut-percent">{item.value}%</span>
                        <span className="sdg-donut-caption">
                          текущий уровень
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="result-section">
          <h3 className="result-section-title">
            Категории устойчивого развития
          </h3>

          {!categories.length ? (
            <div className="section-box">
              Категории устойчивого развития пока не получены.
            </div>
          ) : (
            <div className="sdg-cards-grid">
              {categories.map((category, index) => {
                const value = toPercent(category.value);

                return (
                  <div
                    key={`${category.category_name}-${index}`}
                    className="sdg-card"
                  >
                    <div className="sdg-card-top">
                      <div className="sdg-card-title">
                        {category.category_name || `Категория ${index + 1}`}
                      </div>

                      <div className="sdg-card-percent">{value}%</div>
                    </div>

                    <div className="section-text">
                      <b>Связанные ЦУР:</b>{" "}
                      {Array.isArray(category.sdg_numbers) &&
                      category.sdg_numbers.length
                        ? category.sdg_numbers.join(", ")
                        : "—"}
                    </div>

                    <div
                      style={{
                        width: "100%",
                        height: 18,
                        borderRadius: 999,
                        background: "#E5E7EB",
                        overflow: "hidden",
                        marginTop: 18,
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.min(value, 100)}%`,
                          height: "100%",
                          background: COLORS[index % COLORS.length],
                          borderRadius: 999,
                          transition: "0.4s",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="result-section">
          <h3 className="result-section-title">Прогнозные графики</h3>

          {!chartGroups.length ? (
            <div className="section-box">Прогноз пока недоступен.</div>
          ) : (
            <div className="sdg-cards-grid">
              {chartGroups.map((group) => (
                <div key={group.sdgNumber} className="sdg-card">
                  <div className="sdg-card-top">
                    <div className="sdg-card-title">ЦУР {group.sdgNumber}</div>
                  </div>

                  <div className="sdg-card-label">
                    {SDG_LABELS[group.sdgNumber] || `ЦУР ${group.sdgNumber}`}
                  </div>

                  <div style={{ width: "100%", height: 260 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={group.data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="year" />
                        <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                        <Tooltip formatter={(value) => `${value}%`} />
                        <Legend />

                        {group.series.map((serie, index) => (
                          <Line
                            key={serie.label}
                            type="monotone"
                            dataKey={serie.label}
                            stroke={COLORS[index % COLORS.length]}
                            strokeWidth={2}
                            dot={{ r: 3 }}
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="result-section">
          <h3 className="result-section-title">Рекомендованные ЦУР</h3>

          {!recommendedSdgs.length ? (
            <div className="section-box">Рекомендованные ЦУР пока не получены.</div>
          ) : (
            <div className="sdg-cards-grid">
              {recommendedSdgs.map((item, index) => {
                const sdgNumber = Number(item.sdg_number ?? item.sdgNumber);
                const current = toPercent(
                  item.current_value ?? item.currentValue
                );
                const recommended = toPercent(
                  item.recommended_value ?? item.recommendedValue
                );
                const delta = toPercent(item.delta);

                return (
                  <div key={`${sdgNumber}-${index}`} className="sdg-card">
                    <div className="sdg-card-top">
                      <div className="sdg-card-title">ЦУР {sdgNumber}</div>

                      <div className="sdg-card-percent">
                        {delta > 0 ? "+" : ""}
                        {delta}%
                      </div>
                    </div>

                    <div className="sdg-card-label">
                      {SDG_LABELS[sdgNumber] || `ЦУР ${sdgNumber}`}
                    </div>

                    <div className="section-text">
                      Текущее значение: <b>{current}%</b>
                      <br />
                      Рекомендуемое значение: <b>{recommended}%</b>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="result-section">
          <h3 className="result-section-title">Новости и внешние факторы</h3>

          {!news.length ? (
            <div className="section-box">Новости пока не получены.</div>
          ) : (
            <div className="news-list">
              {news.map((item, index) => (
                <div key={index} className="section-box">
                  <h4>{item.news_title || item.title_en || `Новость ${index + 1}`}</h4>

                  <p className="section-text">
                    <b>PESTEL:</b> {item.pestel_type || "—"} •{" "}
                    <b>Тип влияния:</b>{" "}
                    {item.impact_type === "OPPORTUNITY"
                      ? "Возможность"
                      : item.impact_type === "THREAT"
                      ? "Угроза"
                      : item.impact_type || "—"}{" "}
                    • <b>Сила:</b> {toPercent(item.impact_strength)}%
                  </p>

                  {Array.isArray(item.sdg) && item.sdg.length > 0 && (
                    <p className="section-text">
                      <b>Связанные ЦУР:</b> {item.sdg.join(", ")}
                    </p>
                  )}

                  {item.url && (
                    <a href={item.url} target="_blank" rel="noreferrer">
                      Читать источник
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="result-section">
          <h3 className="result-section-title">AI-анализ и рекомендации</h3>

          {!aiAnswer ? (
            <div className="section-box">AI-анализ пока не получен.</div>
          ) : (
            <div className="section-box">
              {aiAnswer.split("\n").map((line, index) => (
                <p key={index} className="section-text">
                  {line}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}