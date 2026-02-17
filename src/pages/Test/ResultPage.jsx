import React, { useEffect, useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { resultApi } from "../../api/client"; // проверь путь
import "./ResultPage.css";

export default function ResultPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchResult = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await resultApi.getResult(); // /api/solve/
      setData(res);
    } catch (err) {
      setError(err?.message || "Ошибка загрузки результата");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResult();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Собираем общий chartData по индексам (P1..Pn)
  const chartData = useMemo(() => {
    const inc = data?.increasing || [];
    const wave = data?.wave || [];
    const dec = data?.decreasing || [];

    const n = Math.max(inc.length, wave.length, dec.length);

    return Array.from({ length: n }, (_, i) => ({
      name: `P${i + 1}`,
      increasing: inc[i] ?? null,
      wave: wave[i] ?? null,
      decreasing: dec[i] ?? null,
    }));
  }, [data]);

  // Среднее по всем значениям всех линий
  const avg = useMemo(() => {
    if (!data) return 0;

    const all = [
      ...(data.increasing || []),
      ...(data.wave || []),
      ...(data.decreasing || []),
    ].map((x) => Number(x)).filter((x) => Number.isFinite(x));

    if (all.length === 0) return 0;
    const sum = all.reduce((a, b) => a + b, 0);
    return Math.round(sum / all.length);
  }, [data]);

  const count = useMemo(() => chartData.length, [chartData]);

  const level = useMemo(() => {
    if (avg >= 75) return { label: "Высокий", hint: "Сильные практики уже внедрены. Удерживайте темп и масштабируйте." };
    if (avg >= 45) return { label: "Средний", hint: "Есть хороший фундамент. Уточните приоритеты и закрепите процессы." };
    return { label: "Низкий", hint: "Рекомендуется начать с базовых политик и измерения показателей." };
  }, [avg]);

  if (loading) {
    return (
      <div className="result-wrapper">
        <div className="result-card">
          <div className="result-header">
            <div>
              <h1 className="result-title">Результаты тестирования</h1>
              <p className="result-subtitle">Загружаем данные…</p>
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

  if (error) {
    return (
      <div className="result-wrapper">
        <div className="result-card">
          <div className="result-header">
            <div>
              <h1 className="result-title">Результаты тестирования</h1>
              <p className="result-subtitle">Не удалось загрузить данные</p>
            </div>
            <button className="result-btn" onClick={fetchResult}>Обновить</button>
          </div>

          <div className="result-error">{error}</div>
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
              Дата: {new Date().toLocaleDateString()} • Средний уровень: <b>{avg}%</b> • {level.label}
            </p>
          </div>

          <button className="result-btn" onClick={fetchResult}>Обновить</button>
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
            <h3 className="section-title">Рекомендация</h3>
            <div className="section-box">
              <ul className="reco-list">
                <li>{data?.phrase || "—"}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="result-section chart-section">
          <h3 className="section-title">Уровень по каждому показателю</h3>

          <div className="chart-box">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                {/* 3 линии (цвета не задаю — но recharts может дефолтно не красить, тогда зададим) */}
                <Line type="monotone" dataKey="increasing" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="wave" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="decreasing" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="meta-row">
            <div className="meta-item">
              <span className="meta-label">Кол-во показателей</span>
              <span className="meta-value">{count}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Среднее значение</span>
              <span className="meta-value">{avg}%</span>
            </div>
          </div>

          <div className="legend-note">
            Линии: increasing / wave / decreasing
          </div>
        </div>

        <div className="result-footer-note">
          * Данные получены из API (8010) по endpoint <code>/api/solve/</code>.
        </div>
      </div>
    </div>
  );
}
