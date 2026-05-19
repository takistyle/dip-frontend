const GENERAL_QUESTIONS_API = "http://localhost:8000/portal/general-questions/";
const SDG_QUESTIONS_API = "http://localhost:8000/portal/sdg-questions/";

const USERS_STORAGE_KEY = "admin_users_v1";
const QUESTIONS_STORAGE_KEY = "admin_questions_v1";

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

function normalizeGeneralQuestion(item) {
  return {
    id: `general_${item.id}`,
    sourceId: item.id,
    type: "general",
    text: item.text || "",
    texts: {
      ru: item.text || "",
      en: "",
      kz: "",
    },
    sdgNumber: null,
    weight: null,
    options: Array.isArray(item.answers)
      ? item.answers.map((opt) => ({
          id: opt.id,
          text: opt.text || "",
          score: Number(opt.score) || 0,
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
    texts: {
      ru: item.text || "",
      en: "",
      kz: "",
    },
    sdgNumber: Number(item.sdg_number) || null,
    weight: Number(item.weight) || 0,
    options: Array.isArray(item.answers)
      ? item.answers.map((opt) => ({
          id: opt.id,
          text: opt.text || "",
          score: Number(opt.score) || 0,
        }))
      : [],
  };
}

async function tryLoadFromBackend() {
  try {
    const token = localStorage.getItem("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    const [generalRes, sdgRes] = await Promise.all([
      fetch(`${GENERAL_QUESTIONS_API}?lang=ru`, { headers }),
      fetch(`${SDG_QUESTIONS_API}?lang=ru`, { headers }),
    ]);

    if (!generalRes.ok || !sdgRes.ok) {
      throw new Error("Admin questions are unavailable from backend");
    }

    const [generalData, sdgData] = await Promise.all([
      generalRes.json(),
      sdgRes.json(),
    ]);

    const generalQuestions = Array.isArray(generalData)
      ? generalData.map(normalizeGeneralQuestion)
      : [];
    const sdgQuestions = Array.isArray(sdgData) ? sdgData.map(normalizeSdgQuestion) : [];

    return [...generalQuestions, ...sdgQuestions];
  } catch {
    return null;
  }
}

function seedUsersIfNeeded(currentUser) {
  const users = readStorage(USERS_STORAGE_KEY, []);
  if (users.length > 0) return users;

  const seed = [
    {
      id: 1,
      username: currentUser?.username || "admin",
      email: currentUser?.email || "admin@example.com",
      active: true,
    },
  ];

  writeStorage(USERS_STORAGE_KEY, seed);
  return seed;
}

export const adminApi = {
  async getUsers(currentUser) {
    return seedUsersIfNeeded(currentUser);
  },

  async createUser(payload) {
    const users = readStorage(USERS_STORAGE_KEY, []);
    const user = {
      id: nextId(users),
      username: payload.username?.trim() || "",
      email: payload.email?.trim() || "",
      active: payload.active ?? true,
    };
    const updated = [user, ...users];
    writeStorage(USERS_STORAGE_KEY, updated);
    return user;
  },

  async updateUser(userId, payload) {
    const users = readStorage(USERS_STORAGE_KEY, []);
    const updated = users.map((item) =>
      item.id === userId
        ? {
            ...item,
            ...payload,
            username: payload.username?.trim() ?? item.username,
            email: payload.email?.trim() ?? item.email,
          }
        : item
    );
    writeStorage(USERS_STORAGE_KEY, updated);
    return updated.find((item) => item.id === userId);
  },

  async deleteUser(userId) {
    const users = readStorage(USERS_STORAGE_KEY, []);
    const updated = users.filter((item) => item.id !== userId);
    writeStorage(USERS_STORAGE_KEY, updated);
    return true;
  },

  async getQuestions() {
    const localQuestions = readStorage(QUESTIONS_STORAGE_KEY, []);
    if (localQuestions.length > 0) return localQuestions;

    const backendQuestions = await tryLoadFromBackend();
    if (backendQuestions && backendQuestions.length > 0) {
      writeStorage(QUESTIONS_STORAGE_KEY, backendQuestions);
      return backendQuestions;
    }

    return [];
  },

  async createQuestion(payload) {
    const questions = readStorage(QUESTIONS_STORAGE_KEY, []);
    const question = {
      id: `${payload.type}_${nextId(questions)}`,
      sourceId: null,
      type: payload.type,
      text: payload.text?.trim() || payload.texts?.ru?.trim() || "",
      texts: {
        ru: payload.texts?.ru?.trim() || "",
        en: payload.texts?.en?.trim() || "",
        kz: payload.texts?.kz?.trim() || "",
      },
      sdgNumber: payload.type === "sdg" ? Number(payload.sdgNumber) || null : null,
      weight: payload.type === "sdg" ? Number(payload.weight) || 0 : null,
      options: Array.isArray(payload.options) ? payload.options : [],
    };
    const updated = [question, ...questions];
    writeStorage(QUESTIONS_STORAGE_KEY, updated);
    return question;
  },

  async updateQuestion(questionId, payload) {
    const questions = readStorage(QUESTIONS_STORAGE_KEY, []);
    const updated = questions.map((item) =>
      item.id === questionId
        ? {
            ...item,
            ...payload,
            texts: {
              ru: payload.texts?.ru?.trim() ?? item.texts?.ru ?? "",
              en: payload.texts?.en?.trim() ?? item.texts?.en ?? "",
              kz: payload.texts?.kz?.trim() ?? item.texts?.kz ?? "",
            },
            text:
              payload.text?.trim() ??
              payload.texts?.ru?.trim() ??
              item.text ??
              item.texts?.ru ??
              "",
            sdgNumber:
              payload.type === "sdg"
                ? Number(payload.sdgNumber ?? item.sdgNumber) || null
                : null,
            weight:
              payload.type === "sdg"
                ? Number(payload.weight ?? item.weight) || 0
                : null,
          }
        : item
    );
    writeStorage(QUESTIONS_STORAGE_KEY, updated);
    return updated.find((item) => item.id === questionId);
  },

  async deleteQuestion(questionId) {
    const questions = readStorage(QUESTIONS_STORAGE_KEY, []);
    const updated = questions.filter((item) => item.id !== questionId);
    writeStorage(QUESTIONS_STORAGE_KEY, updated);
    return true;
  },
};
