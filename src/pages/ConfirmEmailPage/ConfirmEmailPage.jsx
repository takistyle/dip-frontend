import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { authApi } from "../../api/client";
import "./ConfirmEmailPage.css";

export default function ConfirmEmailPage() {
  const { uidb64, token } = useParams();
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function confirmEmail() {
      try {
        await authApi.confirmEmail(uidb64, token);

        setStatus("success");
        setMessage("Почта успешно подтверждена. Теперь вы можете войти в аккаунт.");
      } catch (error) {
        console.error("Confirm email error:", error);

        setStatus("error");
        setMessage(
          error?.message ||
            "Не удалось подтвердить почту. Возможно, ссылка устарела."
        );
      }
    }

    if (uidb64 && token) {
      confirmEmail();
    } else {
      setStatus("error");
      setMessage("Некорректная ссылка подтверждения.");
    }
  }, [uidb64, token]);

  return (
    <main className="confirm-email-page">
      <section className="confirm-email-card">
        {status === "loading" && (
          <>
            <div className="confirm-email-loader" />
            <h1>Подтверждаем почту</h1>
            <p>Пожалуйста, подождите несколько секунд.</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="confirm-email-icon success">✓</div>
            <h1>Почта подтверждена</h1>
            <p>{message}</p>

            <Link to="/login" className="confirm-email-button">
              Перейти ко входу
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <div className="confirm-email-icon error">!</div>
            <h1>Ошибка подтверждения</h1>
            <p>{message}</p>

            <Link to="/register" className="confirm-email-button">
              Вернуться к регистрации
            </Link>
          </>
        )}
      </section>
    </main>
  );
}