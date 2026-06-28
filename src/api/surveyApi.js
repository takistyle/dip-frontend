const RUNTIME_PORTAL_API_URL = "__PORTAL_API_URL__";

const PORTAL_API_URL =
  RUNTIME_PORTAL_API_URL !== "__PORTAL_API_URL__"
    ? RUNTIME_PORTAL_API_URL
    : process.env.REACT_APP_PORTAL_API_URL || "http://localhost:8000";

function getToken() {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("access") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("authToken")
  );
}

async function request(url, options = {}) {
  const token = getToken();

  console.log("REQUEST URL:", url);
  console.log("TOKEN:", token);

  const res = await fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body
        ? { "Content-Type": "application/json" }
        : {}),

      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),

      ...(options.headers || {}),
    },
  });

  const contentType = res.headers.get("content-type") || "";

  if (!res.ok) {
    let msg = `Ошибка запроса: ${res.status}`;

    try {
      if (contentType.includes("application/json")) {
        const err = await res.json();

        msg =
          err?.detail ||
          err?.message ||
          err?.error ||
          JSON.stringify(err);
      } else {
        const text = await res.text();

        if (text) {
          msg = text;
        }
      }
    } catch {}

    throw new Error(msg);
  }

  if (contentType.includes("application/json")) {
    return await res.json();
  }

  const text = await res.text();

  return text ? { message: text } : null;
}

export async function getGeneralQuestions(lang = "ru") {
  return request(
    `${PORTAL_API_URL}/portal/general-questions/?lang=${lang}`
  );
}

export async function getSdgQuestions(lang = "ru") {
  return request(
    `${PORTAL_API_URL}/portal/sdg-questions/?lang=${lang}`
  );
}

export async function submitAdaptiveSurvey(lang = "ru", payload) {
  return request(
    `${PORTAL_API_URL}/portal/adaptive-survey/?lang=${lang}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export async function submitSurvey(payload) {
  return request(`${PORTAL_API_URL}/portal/questionnaire-result/`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getQuestionnaireRecommendations(submittedId) {
  return request(
    `${PORTAL_API_URL}/portal/questionnaire/${submittedId}/recommendations/`
  );
}

export async function getQuestionnaireStatus(submittedId) {
  return request(
    `${PORTAL_API_URL}/portal/questionnaire/${submittedId}/status/`
  );
}

export async function getAllQuestionnaireResults() {
  return request(
    `${PORTAL_API_URL}/portal/questionnaire/results/`
  );
}
