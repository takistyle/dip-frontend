import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { authApi } from "../../api/client";
import "./ConfirmEmailPage.css";

export default function ConfirmEmailPage() {
  const { uidb64, token } = useParams();
  const { t } = useTranslation();
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function confirmEmail() {
      try {
        await authApi.confirmEmail(uidb64, token);
        setStatus("success");
        setMessage(t("confirmEmail.successDesc"));
      } catch (error) {
        console.error("Confirm email error:", error);
        setStatus("error");
        setMessage(error?.message || t("confirmEmail.errorDesc"));
      }
    }

    if (uidb64 && token) {
      confirmEmail();
    } else {
      setStatus("error");
      setMessage(t("confirmEmail.errorInvalidLink"));
    }
  }, [uidb64, token, t]);

  return (
    <main className="confirm-email-page">
      <section className="confirm-email-card">
        {status === "loading" && (
          <>
            <div className="confirm-email-loader" />
            <h1>{t("confirmEmail.loading")}</h1>
            <p>{t("confirmEmail.loadingDesc")}</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="confirm-email-icon success" aria-hidden="true">
              OK
            </div>
            <h1>{t("confirmEmail.successTitle")}</h1>
            <p>{message}</p>
            <Link to="/login" className="confirm-email-button">
              {t("confirmEmail.successBtn")}
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <div className="confirm-email-icon error" aria-hidden="true">
              !
            </div>
            <h1>{t("confirmEmail.errorTitle")}</h1>
            <p>{message}</p>
            <Link to="/register" className="confirm-email-button">
              {t("confirmEmail.errorBtn")}
            </Link>
          </>
        )}
      </section>
    </main>
  );
}
