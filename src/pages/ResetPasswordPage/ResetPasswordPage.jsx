import React, { useState } from "react";
import { authApi } from "../../api/client";
import "./ResetPasswordPage.css";

export default function ResetPasswordPage() {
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

      setMessage(
        "Если аккаунт существует, ссылка для восстановления отправлена на почту."
      );
    } catch (e) {
      setError(e.message || "Ошибка отправки письма");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="reset-password-page">
      <section className="reset-password-card">
        <h1>Восстановление пароля</h1>

        <p>
          Введите email, и мы отправим ссылку для восстановления пароля.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Введите email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Отправка..." : "Отправить ссылку"}
          </button>
        </form>

        {message && <div className="success-message">{message}</div>}

        {error && <div className="error-message">{error}</div>}
      </section>
    </main>
  );
}