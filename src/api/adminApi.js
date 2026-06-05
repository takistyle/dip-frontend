const AUTH_API = process.env.REACT_APP_AUTH_API_URL || "http://localhost:8000";
const GENERAL_QUESTIONS_API = `${AUTH_API}/portal/general-questions/`;
const SDG_QUESTIONS_API = `${AUTH_API}/portal/sdg-questions/`;
const REGISTER_API = `${AUTH_API}/portal/register/`;
const ADMIN_USERS_API = `${AUTH_API}/portal/admin/users/`;
const ADMIN_GENERAL_QUESTION_API = `${AUTH_API}/portal/admin/questions/general/`;
const ADMIN_SDG_QUESTION_API = `${AUTH_API}/portal/admin/questions/sdg/`;

const USERS_STORAGE_KEY = "admin_users_v2";
const QUESTIONS_OVERRIDES_KEY = "admin_questions_overrides_v1";

const SUPPORTED_LANGS = ["ru", "en", "kz"];

const capabilities = {
  users: {
    list: true,
    create: true,
    update: false,
    delete: false,
    reason:
      "Edit/delete user actions are disabled. List/create are available with backend-first mode and local fallback.",
  },
  questions: {
    list: true,
    create: false,
    update: true,
    delete: false,
    reason:
      "Structure changes are locked to keep SDG rules intact. Text/translation edits are backend-first with local fallback.",
  },
};

function readStorage(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function nextId(list) {
  return list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}

function readOverridesMap() {
  try {
    const raw = localStorage.getItem(QUESTIONS_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeOverridesMap(value) {
  localStorage.setItem(QUESTIONS_OVERRIDES_KEY, JSON.stringify(value));
}

async function extractErrorDetails(response) {
  try {
    const data = await response.json();
    if (data?.error) return data.error;
    if (data?.detail) return data.detail;
    if (typeof data === "object") {
      const firstKey = Object.keys(data)[0];
      const val = data[firstKey];
      if (Array.isArray(val) && val.length) return String(val[0]);
      if (typeof val === "string") return val;
    }
    return JSON.stringify(data);
  } catch {
    try {
      return await response.text();
    } catch {
      return "";
    }
  }
}

function withAuthHeaders() {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("access") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("authToken");

  return token ? { Authorization: `Bearer ${token}` } : {};
}

function normalizeUser(item) {
  if (!item || typeof item !== "object") return null;

  return {
    id: item.id ?? item.user_id ?? item.pk ?? Date.now(),
    username: item.username || item.login || item.name || "",
    email: item.email || "",
    active: item.active ?? item.is_active ?? true,
    source: "backend-users",
  };
}

function mergeUsers(currentUser, backendUsers = [], shadowUsers = []) {
  const byUsername = new Map();

  if (currentUser?.username) {
    byUsername.set(String(currentUser.username).toLowerCase(), {
      id: 1,
      username: currentUser.username,
      email: currentUser.email || "",
      active: true,
      source: "current-user",
    });
  }

  backendUsers.forEach((item) => {
    const normalized = normalizeUser(item);
    if (!normalized?.username) return;
    byUsername.set(String(normalized.username).toLowerCase(), normalized);
  });

  shadowUsers.forEach((item) => {
    if (!item?.username) return;
    const key = String(item.username).toLowerCase();
    if (!byUsername.has(key)) {
      byUsername.set(key, item);
    }
  });

  return Array.from(byUsername.values()).sort((a, b) =>
    String(a.username).localeCompare(String(b.username))
  );
}

function parseQuestionId(questionId) {
  const raw = String(questionId || "");
  const match = raw.match(/^(general|sdg)_(\d+)$/);

  if (!match) return null;

  return {
    type: match[1],
    sourceId: Number(match[2]),
    compositeId: raw,
  };
}

function toTranslationsArray(texts = {}) {
  return SUPPORTED_LANGS.map((lang) => ({
    language: lang,
    text: String(texts[lang] || "").trim(),
  })).filter((item) => item.text.length > 0);
}

function buildQuestionPatchPayload(type, payload) {
  const text = String(payload?.text || "").trim();
  const texts = {
    ru: String(payload?.texts?.ru || "").trim(),
    en: String(payload?.texts?.en || "").trim(),
    kz: String(payload?.texts?.kz || "").trim(),
  };

  const body = {
    text,
    texts,
    translations: toTranslationsArray(texts),
    options: Array.isArray(payload?.options)
      ? payload.options.map((opt) => ({
          id: opt.id,
          text: String(opt.text || "").trim(),
        }))
      : [],
  };

  if (type === "sdg") {
    body.sdg_number =
      payload?.sdgNumber === null || payload?.sdgNumber === ""
        ? null
        : Number(payload.sdgNumber);
    body.weight =
      payload?.weight === null || payload?.weight === ""
        ? null
        : Number(payload.weight);
  }

  return body;
}

function normalizeQuestionFromResponse(parsedQuestion, responseData, payload) {
  const fallbackTexts = payload?.texts || { ru: "", en: "", kz: "" };
  const responseTexts =
    responseData?.texts && typeof responseData.texts === "object"
      ? responseData.texts
      : {};

  const texts = {
    ru: String(responseTexts.ru ?? fallbackTexts.ru ?? ""),
    en: String(responseTexts.en ?? fallbackTexts.en ?? ""),
    kz: String(responseTexts.kz ?? fallbackTexts.kz ?? ""),
  };

  const optionsRaw =
    responseData?.options ||
    responseData?.answers ||
    payload?.options ||
    [];

  const options = Array.isArray(optionsRaw)
    ? optionsRaw.map((opt, index) => ({
        id: opt.id ?? index + 1,
        text: String(opt.text || ""),
        score: Number(opt.score) || index + 1,
      }))
    : [];

  const text =
    responseData?.text ||
    texts.ru ||
    texts.en ||
    texts.kz ||
    String(payload?.text || "");

  return {
    id: parsedQuestion.compositeId,
    sourceId: parsedQuestion.sourceId,
    type: parsedQuestion.type,
    text,
    texts,
    sdgNumber:
      parsedQuestion.type === "sdg"
        ? Number(
            responseData?.sdg_number ??
              responseData?.sdgNumber ??
              payload?.sdgNumber ??
              0
          ) || null
        : null,
    weight:
      parsedQuestion.type === "sdg"
        ? Number(responseData?.weight ?? payload?.weight ?? 0)
        : null,
    options,
  };
}

async function fetchUsersFromBackend() {
  const response = await fetch(ADMIN_USERS_API, {
    method: "GET",
    credentials: "include",
    headers: withAuthHeaders(),
  });

  if (!response.ok) {
    if (response.status === 404 || response.status === 405) {
      return null;
    }

    const detail = await extractErrorDetails(response);
    throw new Error(detail || "Failed to load users from backend");
  }

  const data = await response.json().catch(() => []);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

async function updateQuestionInBackend(parsedQuestion, payload) {
  const baseUrl =
    parsedQuestion.type === "general"
      ? ADMIN_GENERAL_QUESTION_API
      : ADMIN_SDG_QUESTION_API;

  const response = await fetch(`${baseUrl}${parsedQuestion.sourceId}/`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...withAuthHeaders(),
    },
    body: JSON.stringify(buildQuestionPatchPayload(parsedQuestion.type, payload)),
  });

  if (!response.ok) {
    if (response.status === 404 || response.status === 405) {
      return null;
    }

    const detail = await extractErrorDetails(response);
    throw new Error(detail || "Failed to update question in backend");
  }

  const data = await response.json().catch(() => ({}));
  return normalizeQuestionFromResponse(parsedQuestion, data, payload);
}

function normalizeGeneralQuestion(item) {
  return {
    id: `general_${item.id}`,
    sourceId: item.id,
    type: "general",
    text: item.text || "",
    texts: { ru: "", en: "", kz: "" },
    sdgNumber: null,
    weight: null,
    options: Array.isArray(item.answers)
      ? item.answers.map((opt, index) => ({
          id: opt.id ?? index + 1,
          text: opt.text || "",
          score: Number(opt.score) || index + 1,
        }))
      : [],
  };
}

function normalizeSdgQuestion(item) {
  return {
    id: `sdg_${item.id}`,
    sourceId: item.id,
    type: "sdg",
    text: item.text || "",
    texts: { ru: "", en: "", kz: "" },
    sdgNumber: Number(item.sdg_number) || null,
    weight: Number(item.weight) || 0,
    options: Array.isArray(item.answers)
      ? item.answers.map((opt, index) => ({
          id: opt.id ?? index + 1,
          text: opt.text || "",
          score: Number(opt.score) || index + 1,
        }))
      : [],
  };
}

async function fetchQuestionsForLang(lang) {
  const headers = withAuthHeaders();

  const [generalRes, sdgRes] = await Promise.all([
    fetch(`${GENERAL_QUESTIONS_API}?lang=${lang}`, {
      headers,
      credentials: "include",
    }),
    fetch(`${SDG_QUESTIONS_API}?lang=${lang}`, {
      headers,
      credentials: "include",
    }),
  ]);

  if (!generalRes.ok || !sdgRes.ok) {
    const detail = !generalRes.ok
      ? await extractErrorDetails(generalRes)
      : await extractErrorDetails(sdgRes);

    throw new Error(detail || "Failed to load questions from backend");
  }

  const [generalData, sdgData] = await Promise.all([
    generalRes.json(),
    sdgRes.json(),
  ]);

  return {
    general: Array.isArray(generalData) ? generalData : [],
    sdg: Array.isArray(sdgData) ? sdgData : [],
  };
}

async function loadQuestionsFromBackendWithTranslations() {
  const byKey = new Map();

  for (const lang of SUPPORTED_LANGS) {
    const { general, sdg } = await fetchQuestionsForLang(lang);

    general.forEach((item) => {
      const key = `general_${item.id}`;
      const existing = byKey.get(key) || normalizeGeneralQuestion(item);
      existing.texts[lang] = item.text || "";
      existing.text = existing.texts.ru || existing.texts.en || existing.texts.kz || "";
      if (lang === "ru" && Array.isArray(item.answers)) {
        existing.options = item.answers.map((opt, index) => ({
          id: opt.id ?? index + 1,
          text: opt.text || "",
          score: Number(opt.score) || index + 1,
        }));
      }
      byKey.set(key, existing);
    });

    sdg.forEach((item) => {
      const key = `sdg_${item.id}`;
      const existing = byKey.get(key) || normalizeSdgQuestion(item);
      existing.texts[lang] = item.text || "";
      existing.text = existing.texts.ru || existing.texts.en || existing.texts.kz || "";
      if (lang === "ru" && Array.isArray(item.answers)) {
        existing.options = item.answers.map((opt, index) => ({
          id: opt.id ?? index + 1,
          text: opt.text || "",
          score: Number(opt.score) || index + 1,
        }));
      }
      byKey.set(key, existing);
    });
  }

  const overrides = readOverridesMap();
  const merged = Array.from(byKey.values()).map((base) => {
    const override = overrides[base.id];
    if (!override) return base;

    const next = {
      ...base,
      text: override.text ?? base.text,
      texts: {
        ...base.texts,
        ...(override.texts || {}),
      },
      options: Array.isArray(base.options)
        ? base.options.map((opt) => {
            const patched =
              Array.isArray(override.options) &&
              override.options.find((item) => item.id === opt.id);
            return patched ? { ...opt, text: patched.text ?? opt.text } : opt;
          })
        : [],
    };

    next.text = next.texts.ru || next.texts.en || next.texts.kz || next.text;
    return next;
  });

  return merged.sort((a, b) => String(a.id).localeCompare(String(b.id)));
}

function getUsersShadow(currentUser) {
  const shadow = readStorage(USERS_STORAGE_KEY, []);
  const baseUser = currentUser
    ? [
        {
          id: 1,
          username: currentUser.username || "admin",
          email: currentUser.email || "",
          active: true,
          source: "current-user",
        },
      ]
    : [];

  const merged = [...baseUser];
  shadow.forEach((item) => {
    if (!merged.some((existing) => existing.username === item.username)) {
      merged.push(item);
    }
  });
  return merged;
}

function unsupported(operation, reason) {
  throw new Error(`${operation} is disabled. ${reason}`);
}

export const adminApi = {
  getCapabilities() {
    return capabilities;
  },

  async getUsers(currentUser) {
    const shadow = readStorage(USERS_STORAGE_KEY, []);
    const backendUsers = await fetchUsersFromBackend();

    if (!backendUsers) {
      return getUsersShadow(currentUser);
    }

    return mergeUsers(currentUser, backendUsers, shadow);
  },

  async createUser(payload) {
    const username = payload.username?.trim();
    const email = payload.email?.trim();
    const password = String(payload.password || "");

    if (!username || !email) {
      throw new Error("Username and email are required");
    }
    if (password.length < 8) {
      throw new Error("Password must contain at least 8 characters");
    }

    const response = await fetch(REGISTER_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username,
        email,
        password,
      }),
    });

    if (!response.ok) {
      const detail = await extractErrorDetails(response);
      throw new Error(detail || "Failed to create user in backend");
    }

    const shadow = readStorage(USERS_STORAGE_KEY, []);
    const created = {
      id: nextId(shadow),
      username,
      email,
      active: payload.active ?? true,
      source: "backend-register",
    };
    writeStorage(USERS_STORAGE_KEY, [created, ...shadow]);
    return created;
  },

  async updateUser() {
    unsupported("User update", capabilities.users.reason);
  },

  async deleteUser() {
    unsupported("User delete", capabilities.users.reason);
  },

  async getQuestions() {
    return loadQuestionsFromBackendWithTranslations();
  },

  async createQuestion() {
    unsupported("Question create", capabilities.questions.reason);
  },

  async updateQuestion(questionId, payload) {
    if (!capabilities.questions.update) {
      unsupported("Question update", capabilities.questions.reason);
    }

    const parsedQuestion = parseQuestionId(questionId);

    if (parsedQuestion) {
      const backendUpdated = await updateQuestionInBackend(parsedQuestion, payload);

      if (backendUpdated) {
        return backendUpdated;
      }
    }

    const overrides = readOverridesMap();
    const safeOptions = Array.isArray(payload.options)
      ? payload.options.map((opt) => ({
          id: opt.id,
          text: String(opt.text || ""),
        }))
      : [];

    overrides[questionId] = {
      text: String(payload.text || "").trim(),
      texts: {
        ru: String(payload.texts?.ru || "").trim(),
        en: String(payload.texts?.en || "").trim(),
        kz: String(payload.texts?.kz || "").trim(),
      },
      options: safeOptions,
      updatedAt: new Date().toISOString(),
    };

    writeOverridesMap(overrides);

    return {
      id: questionId,
      ...payload,
    };
  },

  async deleteQuestion() {
    unsupported("Question delete", capabilities.questions.reason);
  },

  async resetQuestionOverrides() {
    localStorage.removeItem(QUESTIONS_OVERRIDES_KEY);
    return true;
  },
};
