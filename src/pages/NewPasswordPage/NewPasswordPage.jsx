import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { authApi } from "../../api/client";
import "./NewPasswordPage.css";

export default function NewPasswordPage() {
  const { uidb64, token } = useParams();
  const { t } = useTranslation();

  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== repeatPassword) {
      setError(t("newPassword.mismatch"));
      return;
    }

    setLoading(true);
    try {
      await authApi.confirmPasswordReset(uidb64, token, password);
      setSuccess(t("newPassword.successMsg"));
    } catch (e) {
      setError(e.message || t("newPassword.errorMsg"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="new-password-page">
      <section className="new-password-card">
        <h1>{t("newPassword.title")}</h1>
        <p>{t("newPassword.desc")}</p>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            placeholder={t("newPassword.placeholder")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder={t("newPassword.repeatPlaceholder")}
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? t("newPassword.loading") : t("newPassword.submit")}
          </button>
        </form>

        {success && (
          <div className="success-message">
            {success}
            <Link to="/login">{t("newPassword.successLink")}</Link>
          </div>
        )}
        {error && <div className="error-message">{error}</div>}
      </section>
    </main>
  );
}
