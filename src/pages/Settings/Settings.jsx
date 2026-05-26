import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { authApi } from "../../api/client";
import "./Settings.css";

export default function Settings() {
  const { i18n, t } = useTranslation();

  const [selectedLanguage, setSelectedLanguage] = useState(
    i18n.language || "ru"
  );

  const [mailing, setMailing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadSettings() {
      try {
        const data = await authApi.getUserSettings();

        setMailing(Boolean(data?.mailing));
      } catch (e) {
        console.error("Load settings error:", e);
        setError(e.message || "Не удалось загрузить настройки");
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  const handleLanguageChange = (lang) => {
    setSelectedLanguage(lang);
    i18n.changeLanguage(lang);
    setSaved(false);
  };

  const handleSave = async (event) => {
    event.preventDefault();

    setSaving(true);
    setSaved(false);
    setError("");

    try {
      await authApi.updateUserSettings({ mailing });

      setSaved(true);
    } catch (e) {
      console.error("Save settings error:", e);
      setError(e.message || "Не удалось сохранить настройки");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="settings-page">
        <div className="settings-header">
          <h1>{t("settingsPageTitle")}</h1>
          <p>Загрузка настроек...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1>{t("settingsPageTitle")}</h1>
        <p>{t("settingsPageDescription")}</p>
      </div>

      <form className="settings-grid" onSubmit={handleSave}>
        <div className="settings-card">
          <div>
            <h2>{t("settingsLanguageTitle")}</h2>
            <p>{t("settingsLanguageDescription")}</p>
          </div>

          <div className="settings-select-wrapper">
            <select
              value={selectedLanguage}
              onChange={(e) => handleLanguageChange(e.target.value)}
            >
              <option value="ru">{t("settingsLanguageOptionRu")}</option>
              <option value="en">{t("settingsLanguageOptionEn")}</option>
              <option value="kz">{t("settingsLanguageOptionKz")}</option>
            </select>
          </div>
        </div>

        <div className="settings-card">
          <div>
            <h2>{t("settingsNotificationsTitle")}</h2>
            <p>{t("settingsNotificationsDescription")}</p>
          </div>

          <label className="settings-checkbox">
            <input
              type="checkbox"
              checked={mailing}
              onChange={(e) => {
                setMailing(e.target.checked);
                setSaved(false);
              }}
            />
            {t("settingsEmailNotifications")}
          </label>
        </div>

        <div className="settings-actions">
          {saved && (
            <div className="settings-saved">
              {t("settingsSavedMessage")}
            </div>
          )}

          {error && <div className="settings-error">{error}</div>}

          <button type="submit" className="settings-save" disabled={saving}>
            {saving ? "Сохранение..." : t("settingsSaveButton")}
          </button>
        </div>
      </form>
    </div>
  );
}