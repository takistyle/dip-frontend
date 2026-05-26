import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { authApi } from "../../api/client";
import "./NewPasswordPage.css";

export default function NewPasswordPage() {
  const { uidb64, token } = useParams();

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
      setError("Пароли не совпадают");
      return;
    }

    setLoading(true);

    try {
      await authApi.confirmPasswordReset(
        uidb64,
        token,
        password
      );

      setSuccess("Пароль успешно изменён");
    } catch (e) {
      setError(
        e.message ||
          "Не удалось изменить пароль"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="new-password-page">
      <section className="new-password-card">
        <h1>Новый пароль</h1>

        <p>
          Введите новый пароль для вашего аккаунта.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            placeholder="Новый пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Повторите пароль"
            value={repeatPassword}
            onChange={(e) =>
              setRepeatPassword(e.target.value)
            }
            required
          />

          <button type="submit" disabled={loading}>
            {loading
              ? "Сохранение..."
              : "Сохранить пароль"}
          </button>
        </form>

        {success && (
          <div className="success-message">
            {success}

            <Link to="/login">
              Перейти ко входу
            </Link>
          </div>
        )}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
      </section>
    </main>
  );
}