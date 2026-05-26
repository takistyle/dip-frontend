import { useState } from "react";
import {
  useNavigate,
  useLocation,
  Link,
} from "react-router-dom";

import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";

import "./Login.css";

export default function Login() {
  const { t } = useTranslation();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const from =
    location.state?.from?.pathname || "/profile";

  const handleChange = (e) => {
    setError("");

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const togglePassword = () =>
    setShowPassword(!showPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login({
        username: form.username,
        password: form.password,
      });

      navigate(from, { replace: true });
    } catch (err) {
      console.error(err);

      setError(
        err?.message || t("login.invalid")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h1 className="login-title">
          {t("login.title")}
        </h1>

        <form
          className="login-form"
          onSubmit={handleSubmit}
        >
          <label>
            {t("login.loginLabel")}

            <input
              type="text"
              name="username"
              placeholder={t(
                "login.emailPlaceholder"
              )}
              value={form.username}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            {t("login.passwordLabel")}

            <input
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              name="password"
              placeholder={t(
                "login.passwordPlaceholder"
              )}
              value={form.password}
              onChange={handleChange}
              required
            />
          </label>

          <label className="show-password">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={togglePassword}
            />

            {t("login.showPassword")}
          </label>

          {error && (
            <div className="login-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-btn"
            disabled={loading}
          >
            {loading
              ? t("login.loading")
              : t("login.submit")}
          </button>

          <Link
            to="/reset-password"
            className="forgot-password-link"
          >
            Забыли пароль?
          </Link>
        </form>

        <p className="auth-link">
          {t("login.noAccount")}{" "}
          <button
            type="button"
            className="link-button"
            onClick={() =>
              navigate("/register")
            }
          >
            {t("login.toRegister")}
          </button>
        </p>
      </div>
    </div>
  );
}