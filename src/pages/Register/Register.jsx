import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";
import "./Register.css";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { t } = useTranslation();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setError("");
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError(t("register.passwordMismatch"));
      return;
    }

    setLoading(true);
    try {
      await register({
        username: form.username,
        email: form.email,
        password: form.password,
      });

      navigate("/login");
    } catch (err) {
      const msg =
        err?.message || t("register.errorGeneric")

      if (String(msg).toLowerCase().includes("username already exists")) {
        setError(
          t("register.usernameTaken")
        );
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-wrapper">
      <div className="register-card">
        <h1 className="register-title">{t("register.title")}</h1>

        <form className="register-form" onSubmit={handleSubmit}>
          <label>
            {t("register.usernameLabel")}
            <input
              type="text"
              name="username"
              placeholder={t("register.usernamePlaceholder")}
              value={form.username}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            {t("register.emailLabel")}
            <input
              type="email"
              name="email"
              placeholder={t("register.emailPlaceholder")}
              value={form.email}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            {t("register.passwordLabel")}
            <input
              type="password"
              name="password"
              placeholder={t("register.passwordPlaceholder")}
              value={form.password}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            {t("register.confirmLabel")}
            <input
              type="password"
              name="confirmPassword"
              placeholder={t("register.confirmPlaceholder")}
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />
          </label>

          {error && <div className="register-error">{error}</div>}

          <button type="submit" className="register-btn" disabled={loading}>
            {loading
              ? t("register.loading")
              : t("register.submit")}
          </button>
        </form>

        <p className="auth-link">
          {t("register.haveAccount")}{" "}
          <button
            type="button"
            className="link-button"
            onClick={() => navigate("/login")}
          >
            {t("register.toLogin")}
          </button>
        </p>
      </div>
    </div>
  );
}
