export async function getGeneralQuestions(lang = "ru") {
  const token = localStorage.getItem("token");

  const res = await fetch(
    `http://localhost:3000/api/questionnaire/questions?lang=${lang}`,
    {
      method: "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );

  const contentType = res.headers.get("content-type") || "";

  if (!res.ok) {
    let msg = `Ошибка получения общих вопросов: ${res.status}`;

    try {
      if (contentType.includes("application/json")) {
        const err = await res.json();
        msg = err?.detail || err?.message || JSON.stringify(err);
      } else {
        const text = await res.text();
        if (text) msg = text;
      }
    } catch {}

    throw new Error(msg);
  }

  return contentType.includes("application/json") ? await res.json() : [];
}

export async function getSdgQuestions(lang = "ru") {
  const token = localStorage.getItem("token");

  const res = await fetch(
    `http://localhost:3000/api/questionnaire/sdg-questions?lang=${lang}`,
    {
      method: "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );

  const contentType = res.headers.get("content-type") || "";

  if (!res.ok) {
    let msg = `Ошибка получения SDG-вопросов: ${res.status}`;

    try {
      if (contentType.includes("application/json")) {
        const err = await res.json();
        msg = err?.detail || err?.message || JSON.stringify(err);
      } else {
        const text = await res.text();
        if (text) msg = text;
      }
    } catch {}

    throw new Error(msg);
  }

  return contentType.includes("application/json") ? await res.json() : [];
}

export async function submitSurvey(payload) {
  const token = localStorage.getItem("token");

  const res = await fetch("http://localhost:5000/api/Answers/Memorize", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  const contentType = res.headers.get("content-type") || "";

  if (!res.ok) {
    let msg = `Ошибка отправки: ${res.status}`;

    try {
      if (contentType.includes("application/json")) {
        const err = await res.json();
        msg = err?.detail || err?.message || JSON.stringify(err);
      } else {
        const text = await res.text();
        if (text) msg = text;
      }
    } catch {}

    throw new Error(msg);
  }

  if (contentType.includes("application/json")) {
    return await res.json();
  }

  const text = await res.text();
  return { message: text || "Успешно отправлено" };
}

export async function getGeneralQuestions(lang = "ru") {
  const token = localStorage.getItem("token");

  const res = await fetch(
    `http://localhost:3000/api/questionnaire/questions?lang=${lang}`,
    {
      method: "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );

  const contentType = res.headers.get("content-type") || "";

  if (!res.ok) {
    let msg = `Ошибка получения общих вопросов: ${res.status}`;

    try {
      if (contentType.includes("application/json")) {
        const err = await res.json();
        msg = err?.detail || err?.message || JSON.stringify(err);
      } else {
        const text = await res.text();
        if (text) msg = text;
      }
    } catch {}

    throw new Error(msg);
  }

  return contentType.includes("application/json") ? await res.json() : [];
}

export async function getSdgQuestions(lang = "ru") {
  const token = localStorage.getItem("token");

  const res = await fetch(
    `http://localhost:3000/api/questionnaire/sdg-questions?lang=${lang}`,
    {
      method: "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );

  const contentType = res.headers.get("content-type") || "";

  if (!res.ok) {
    let msg = `Ошибка получения SDG вопросов: ${res.status}`;

    try {
      if (contentType.includes("application/json")) {
        const err = await res.json();
        msg = err?.detail || err?.message || JSON.stringify(err);
      } else {
        const text = await res.text();
        if (text) msg = text;
      }
    } catch {}

    throw new Error(msg);
  }

  return contentType.includes("application/json") ? await res.json() : [];
}

export async function getSdgResultsByCompanyId(companyId) {
  const token = localStorage.getItem("token");

  const res = await fetch(
    `http://localhost:5000/api/Answers/GetByCompany/${companyId}`,
    {
      method: "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );

  const contentType = res.headers.get("content-type") || "";

  if (!res.ok) {
    let msg = `Ошибка получения результатов: ${res.status}`;

    try {
      if (contentType.includes("application/json")) {
        const err = await res.json();
        msg = err?.detail || err?.message || JSON.stringify(err);
      } else {
        const text = await res.text();
        if (text) msg = text;
      }
    } catch {}

    throw new Error(msg);
  }

  if (contentType.includes("application/json")) {
    return await res.json();
  }

  const text = await res.text();
  return text ? { message: text } : [];
}

export async function getNewsByCompanyId(companyId) {
  const token = localStorage.getItem("token");

  const res = await fetch(
    `http://localhost:5000/api/News/GetNews/${companyId}`,
    {
      method: "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );

  const contentType = res.headers.get("content-type") || "";

  if (!res.ok) {
    let msg = `Ошибка получения новостей: ${res.status}`;

    try {
      if (contentType.includes("application/json")) {
        const err = await res.json();
        msg = err?.detail || err?.message || JSON.stringify(err);
      } else {
        const text = await res.text();
        if (text) msg = text;
      }
    } catch {}

    throw new Error(msg);
  }

  if (contentType.includes("application/json")) {
    const data = await res.json();
    return Array.isArray(data?.news) ? data.news : [];
  }

  return [];
}

export async function getForecastByCompanyId(companyId) {
  const token = localStorage.getItem("token");

  const res = await fetch(
    `http://localhost:5000/api/Forecast/multiyear/${companyId}`,
    {
      method: "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );

  const contentType = res.headers.get("content-type") || "";

  if (!res.ok) {
    let msg = `Ошибка получения прогноза: ${res.status}`;

    try {
      if (contentType.includes("application/json")) {
        const err = await res.json();
        msg = err?.detail || err?.message || JSON.stringify(err);
      } else {
        const text = await res.text();
        if (text) msg = text;
      }
    } catch {}

    throw new Error(msg);
  }

  if (contentType.includes("application/json")) {
    return await res.json();
  }

  const text = await res.text();
  return text ? { message: text } : { labels: [], series: [] };
}

export async function getAiAnalysisByCompanyId(companyId, language = "ru") {
  const token = localStorage.getItem("token");

  const res = await fetch(
    `http://localhost:5000/api/OpenAiChat?companyId=${companyId}&language=${language}`,
    {
      method: "POST",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );

  const contentType = res.headers.get("content-type") || "";

  if (!res.ok) {
    let msg = `Ошибка получения AI-анализа: ${res.status}`;

    try {
      if (contentType.includes("application/json")) {
        const err = await res.json();
        msg = err?.detail || err?.message || JSON.stringify(err);
      } else {
        const text = await res.text();
        if (text) msg = text;
      }
    } catch {}

    throw new Error(msg);
  }

  if (contentType.includes("application/json")) {
    return await res.json();
  }

  const text = await res.text();
  return { answer: text || "Анализ недоступен" };
}