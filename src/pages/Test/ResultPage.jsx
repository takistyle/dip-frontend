import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  getSdgResultsByCompanyId,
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
    fetchAiAnalysis();
  }, [fetchSdgResults, fetchAiAnalysis]);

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
                <li>
                  Локальный результат: {score} / {maxScore}
                </li>
                <li>Процент по тесту: {percent}%</li>
                <li>Количество направлений ЦУР: {sdgData.length}</li>
              </ul>
            </div>
          </div>
        </div>

        {/* БЛОК 1 */}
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
                      <span className="sdg-donut-percent">
                        {item.percentValue}%
                      </span>
                      <span className="sdg-donut-caption">
                        текущий уровень
                      </span>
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
          <div className="section-box section-box--disabled">
            <div className="disabled-block-title">Функция временно недоступна</div>
            <div className="disabled-block-text">
              Блок новостей и внешних событий будет подключён позже.
            </div>
          </div>
        </div>

        {/* БЛОК 3 */}
        <div className="result-section">
          <h3 className="section-title">Прогноз по годам</h3>
          <div className="section-box section-box--disabled">
            <div className="disabled-block-title">Функция временно недоступна</div>
            <div className="disabled-block-text">
              Блок прогнозирования и сценарного анализа будет подключён позже.
            </div>
          </div>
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

        <div className="result-footer-note">
          * Активные блоки используют API <code>/api/Answers/GetByCompany/{"{companyId}"}</code> и{" "}
          <code>/api/OpenAiChat?companyId={"{companyId}"}&language=ru</code>.
        </div>
      </div>
    </div>
  );
}