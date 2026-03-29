import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import "./Settings.css";

export default function Settings() {
  const { i18n } = useTranslation();

  const [language, setLanguage] = useState(() => localStorage.getItem("language") || "ru");
  const [notifications, setNotifications] = useState({
    email: true,
    reports: true,
    system: false,
  });
  const [privacy, setPrivacy] = useState("private");
  const [loading, setLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (language !== i18n.language) {
      i18n.changeLanguage(language);
      localStorage.setItem("language", language);
    }
  }, [language, i18n]);

  const handleLanguageChange = (e) => {
    setLanguage(e.target.value);
  };

  const handleNotificationChange = (type) => (e) => {
    setNotifications((prev) => ({
      ...prev,
      [type]: e.target.checked,
    }));
  };

  const handlePrivacyChange = (e) => {
    setPrivacy(e.target.value);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Error saving settings:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-wrapper" role="main">
      <div className="settings-container">
        <div className="settings-card" data-reveal>
          <div className="settings-header">
            <h1 className="settings-title">Настройки</h1>
            <p className="settings-subtitle">Управляйте настройками приложения</p>
          </div>

          {saveSuccess && (
            <div className="alert alert-success" role="status">
              <span>✓ Настройки сохранены</span>
            </div>
          )}

          <div className="settings-grid">
            <div className="setting-section">
              <h2 className="section-title">Язык интерфейса</h2>
              <p className="section-description">Выберите предпочитаемый язык</p>
              <select
                className="settings-select"
                value={language}
                onChange={handleLanguageChange}
                aria-label="Выберите язык"
              >
                <option value="ru">🇷🇺 Русский</option>
                <option value="kz">🇰🇿 Қазақша</option>
                <option value="en">🇬🇧 English</option>
              </select>
            </div>

            <div className="setting-section">
              <h2 className="section-title">Уведомления</h2>
              <p className="section-description">Управляйте настройками уведомлений</p>
              <div className="checkbox-group">
                <label className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={notifications.email}
                    onChange={handleNotificationChange("email")}
                  />
                  <span>Email уведомления</span>
                </label>
                <label className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={notifications.reports}
                    onChange={handleNotificationChange("reports")}
                  />
                  <span>Уведомления о новых отчетах</span>
                </label>
                <label className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={notifications.system}
                    onChange={handleNotificationChange("system")}
                  />
                  <span>Системные уведомления</span>
                </label>
              </div>
            </div>

            <div className="setting-section">
              <h2 className="section-title">Конфиденциальность</h2>
              <p className="section-description">Контроль видимости профиля</p>
              <select
                className="settings-select"
                value={privacy}
                onChange={handlePrivacyChange}
                aria-label="Выберите уровень приватности"
              >
                <option value="public">Открытый профиль</option>
                <option value="private">Приватный профиль</option>
              </select>
            </div>

            <div className="setting-section">
              <h2 className="section-title">Экспорт данных</h2>
              <p className="section-description">Скачайте свои данные</p>
              <button className="settings-button secondary">
                Скачать мои данные
              </button>
            </div>
          </div>

          <div className="settings-actions">
            <button
              className="settings-button primary"
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? "Сохранение..." : "Сохранить настройки"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}