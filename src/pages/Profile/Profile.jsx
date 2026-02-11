import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Profile.css";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("info");
  const [editing, setEditing] = useState(false);
  const [theme, setTheme] = useState("light");
  const [language, setLanguage] = useState("ru");

  const [profileData, setProfileData] = useState({
    name: user?.name || "Жасдаулет",
    email: user?.email || "user@example.com",
    phone: "+7 777 123 4567",
    city: "Астана",
  });

  const handleChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.body.className = newTheme + "-theme";
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className={`profile-wrapper ${theme}-theme`}>
      <div className="profile-card">
        <div className="profile-hero">
          <div className="profile-avatar" aria-hidden="true">
            {profileData.name?.charAt(0) || "П"}
          </div>
          <div className="profile-identity">
            <h1 className="profile-title">Мой профиль</h1>
            <p className="profile-subtitle">{profileData.email}</p>
            <div className="profile-chips">
              <span className="profile-chip">Город: {profileData.city}</span>
              <span className="profile-chip status">Аккаунт активен</span>
            </div>
          </div>
        </div>

        {/* Вкладки */}
        <div className="profile-tabs">
          <button
            className={activeTab === "info" ? "active" : ""}
            onClick={() => setActiveTab("info")}
          >
            Информация
          </button>
          <button
            className={activeTab === "settings" ? "active" : ""}
            onClick={() => setActiveTab("settings")}
          >
            Настройки
          </button>
        </div>

        {/* INFO */}
        {activeTab === "info" && (
          <div className="profile-info">
            <div className="profile-grid">
              <label className="profile-field">
                Имя пользователя
                <input
                  type="text"
                  name="name"
                  value={profileData.name}
                  onChange={handleChange}
                  disabled={!editing}
                  className="profile-input"
                />
              </label>

              <label className="profile-field">
                Email
                <input
                  type="email"
                  name="email"
                  value={profileData.email}
                  onChange={handleChange}
                  disabled={!editing}
                  className="profile-input"
                />
              </label>

              <label className="profile-field">
                Телефон
                <input
                  type="text"
                  name="phone"
                  value={profileData.phone}
                  onChange={handleChange}
                  disabled={!editing}
                  className="profile-input"
                />
              </label>

              <label className="profile-field">
                Город
                <input
                  type="text"
                  name="city"
                  value={profileData.city}
                  onChange={handleChange}
                  disabled={!editing}
                  className="profile-input"
                />
              </label>
            </div>

            <div className="profile-actions">
              {!editing ? (
                <button className="profile-button primary" onClick={() => setEditing(true)}>
                  Редактировать
                </button>
              ) : (
                <button className="profile-button primary" onClick={() => setEditing(false)}>
                  Сохранить изменения
                </button>
              )}
              <button
                className="profile-button ghost"
                onClick={() => setEditing(false)}
                disabled={!editing}
              >
                Отменить
              </button>
            </div>
          </div>
        )}

        {/* SETTINGS */}
        {activeTab === "settings" && (
          <div className="profile-settings">
            <h2 className="settings-title">Настройки</h2>

            <div className="settings-grid">
              <div className="settings-card">
                <h3>Безопасность</h3>
                <p>Управляйте доступом к аккаунту и сменой пароля.</p>
                <button className="profile-button secondary">Изменить пароль</button>
                <button className="profile-button danger" onClick={handleLogout}>
                  Выйти из аккаунта
                </button>
              </div>

              <div className="settings-card">
                <h3>Интерфейс</h3>
                <p>Выберите язык и тему оформления.</p>
                <label className="profile-field">
                  Язык
                  <select
                    className="profile-select"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  >
                    <option value="ru">Русский</option>
                    <option value="kz">Казахский</option>
                    <option value="en">Английский</option>
                  </select>
                </label>
                <button className="profile-button ghost" onClick={toggleTheme}>
                  {theme === "light" ? "Тёмная тема" : "Светлая тема"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
