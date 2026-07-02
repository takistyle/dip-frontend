const RUNTIME_PORTAL_API_URL = "__PORTAL_API_URL__";

const AUTH_API =
  RUNTIME_PORTAL_API_URL !== "__PORTAL_API_URL__"
    ? RUNTIME_PORTAL_API_URL
    : process.env.REACT_APP_AUTH_API_URL ||
      process.env.REACT_APP_PORTAL_API_URL ||
      "http://localhost:8000";

function getToken() {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("access") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("authToken")
  );
}

function saveToken(data) {
  const token = data?.token || data?.access || data?.access_token;

  if (token) {
    localStorage.setItem("token", token);
  }

  return token;
}

function clearTokens() {
  localStorage.removeItem("token");
  localStorage.removeItem("access");
  localStorage.removeItem("access_token");
  localStorage.removeItem("authToken");
}

async function extractErrorDetails(response) {
  try {
    const data = await response.json();

    if (data?.error) return data.error;
    if (data?.detail) return data.detail;
    if (data?.message) return data.message;

    if (typeof data === "object") {
      const firstKey = Object.keys(data)[0];
      const val = data[firstKey];

      if (Array.isArray(val)) return val[0];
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

async function refreshAccessToken() {
  const response = await fetch(`${AUTH_API}/portal/refresh/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    clearTokens();
    throw new Error("Сессия истекла. Войдите снова.");
  }

  const data = await response.json().catch(() => ({}));
  saveToken(data);

  return data;
}

async function request(baseURL, path, options = {}, retry = true) {
  const { method = "GET", body, headers = {}, skipAuth = false } = options;

  const token = getToken();

  const response = await fetch(`${baseURL}${path}`, {
    method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(skipAuth
        ? {}
        : token
        ? { Authorization: `Bearer ${token}` }
        : {}),
      ...headers,
    },
    body,
  });

  if (response.status === 401 && retry && !skipAuth) {
    await refreshAccessToken();
    return request(baseURL, path, options, false);
  }

  if (!response.ok) {
    const details = await extractErrorDetails(response);
    throw new Error(details || `Ошибка запроса: ${response.status}`);
  }

  return response.json().catch(() => ({}));
}

export const authApi = {
  login({ username, password }) {
    return request(AUTH_API, "/portal/login/", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ username, password }),
    }).then((data) => {
      saveToken(data);
      return data;
    });
  },

  register({ username, email, password, mailing = false }) {
    return request(AUTH_API, "/portal/register/", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ username, email, password, mailing }),
    });
  },

  logout() {
    return request(AUTH_API, "/portal/logout/", {
      method: "POST",
    }).finally(() => {
      clearTokens();
      localStorage.removeItem("user");
    });
  },

  refresh() {
    return refreshAccessToken();
  },

  confirmEmail(uidb64, token) {
    return request(AUTH_API, `/portal/confirm-email/${uidb64}/${token}/`, {
      method: "GET",
      skipAuth: true,
    });
  },

  requestPasswordReset(email) {
    return request(AUTH_API, "/portal/reset-password/", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ email }),
    });
  },

  confirmPasswordReset(uidb64, token, password) {
    return request(AUTH_API, `/portal/reset-password/${uidb64}/${token}/`, {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ password }),
    });
  },

  getUserSettings() {
    return request(AUTH_API, "/portal/user-settings/");
  },

  updateUserSettings({ mailing }) {
    return request(AUTH_API, "/portal/user-settings/", {
      method: "PATCH",
      body: JSON.stringify({ mailing }),
    });
  },

  getOrganization() {
    return request(AUTH_API, "/portal/organization/");
  },

  updateOrganization(payload) {
    return request(AUTH_API, "/portal/organization/", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },
};
