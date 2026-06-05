import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { authApi } from "../../api/client";
import "./ResetPasswordPage.css";

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await authApi.requestPasswordReset(email);
      setMessage(t("resetPassword.successMsg"));
    } catch (e) {
      setError(e.message || t("resetPassword.errorMsg"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="reset-password-page">
      <section className="reset-password-card">
        <h1>{t("resetPassword.title")}</h1>
        <p>{t("resetPassword.desc")}</p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder={t("resetPassword.placeholder")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? t("resetPassword.loading") : t("resetPassword.submit")}
          </button>
        </form>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}
      </section>
    </main>
  );
}
