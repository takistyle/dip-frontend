const AUTH_API = process.env.REACT_APP_AUTH_API_URL || "http://localhost:8000";
const RESULT_API = process.env.REACT_APP_RESULT_API_URL || "http://localhost:8010";

function getToken() {
  return localStorage.getItem("token");
}


async function extractErrorDetails(response) {
  try {
    const data = await response.json();

    
    if (data?.error) return data.error;

    if (data?.detail) return data.detail;

    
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

async function request(baseURL, path, options = {}) {
  const {
    method = "GET",
    body,
    headers = {},
    skipAuth = false,
  } = options;

  const token = getToken();

  const response = await fetch(`${baseURL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(skipAuth ? {} : (token ? { Authorization: `Bearer ${token}` } : {})),
      ...headers,
    },
    body,
  });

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
    });
  },

  register({ username, email, password }) {
    return request(AUTH_API, "/portal/register/", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ username, email, password }),
    });
  },

  logout() {
    return request(AUTH_API, "/portal/logout/", {
      method: "POST",
    });
  },
};


export const resultApi = {
  getResult() {
    return request(RESULT_API, "/api/solve/");
  },
};