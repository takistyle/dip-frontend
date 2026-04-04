import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "react-i18next";
import "./Profile.css";

export default function Profile() {
  const { user } = useAuth();
  const { i18n } = useTranslation();

  const [activeTab, setActiveTab] = useState("info");
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState("");

  const [profileData, setProfileData] = useState({
    name: user?.name || user?.username || "User",
    email: user?.email || "user@example.com",
    phone: user?.phone || "+7 777 123 4567",
    city: user?.city || "Astana",
    bio: user?.bio || "",
    avatar: user?.avatar || null,
  });

  const [formData, setFormData] = useState({ ...profileData });

  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState(false);


  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  }, []);

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const validatePhone = (phone) => {
    const regex = /^\+?[\d\s\-()]{10,}$/;
    return regex.test(phone);
  };

  const handleSaveProfile = async () => {
    setError("");

    if (!formData.name.trim()) {
      setError("Имя не может быть пустым");
      return;
    }

    if (!validateEmail(formData.email)) {
      setError("Некорректный адрес email");
      return;
    }

    if (formData.phone && !validatePhone(formData.phone)) {
      setError("Некорректный номер телефона");
      return;
    }

    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      setProfileData({ ...formData });
      setEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setError("Ошибка при сохранении профиля. Попробуйте позже.");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    setPasswordError("");
    setPasswordSuccess(false);

    if (!passwords.current || !passwords.new || !passwords.confirm) {
      setPasswordError("Все поля должны быть заполнены");
      return;
    }

    if (passwords.new.length < 8) {
      setPasswordError("Новый пароль должен содержать минимум 8 символов");
      return;
    }

    if (passwords.new !== passwords.confirm) {
      setPasswordError("Пароли не совпадают");
      return;
    }

    if (passwords.current === passwords.new) {
      setPasswordError("Новый пароль не должен совпадать со старым");
      return;
    }

    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setPasswords({ current: "", new: "", confirm: "" });
      setPasswordSuccess(true);
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (err) {
      setPasswordError("Ошибка при смене пароля. Попробуйте позже.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswords((prev) => ({ ...prev, [name]: value }));
    setPasswordError("");
  };

  const handleCancel = () => {
    setFormData({ ...profileData });
    setEditing(false);
    setError("");
  };

  return (
    <div className="profile-wrapper" role="main">
      <div className="profile-container">
        <div className="profile-card" data-reveal>
          <div className="profile-hero">
            <div className="profile-avatar" aria-hidden="true">
              <div className="avatar-initials">
                {profileData.name?.charAt(0).toUpperCase() || "U"}
              </div>
            </div>
            <div className="profile-identity">
              <h1 className="profile-title">{profileData.name}</h1>
              <p className="profile-subtitle">{profileData.email}</p>
            </div>
          </div>

          <div className="profile-tabs">
            {[
              { id: "info", label: "Информация" },
              { id: "security", label: "Безопасность" },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`tab-button ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
                aria-selected={activeTab === tab.id}
                role="tab"
              >
                {tab.label}
              </button>
            ))}
          </div>

          {saveSuccess && (
            <div className="alert alert-success" role="status">
              <span>✓ Профиль успешно обновлен</span>
            </div>
          )}

          {error && (
            <div className="alert alert-error" role="alert">
              <span>{error}</span>
            </div>
          )}

          {/* INFO TAB */}
          {activeTab === "info" && (
            <div className="tab-content">
              <div className="profile-grid">
                <div className="profile-field">
                  <label htmlFor="name-input">Имя</label>
                  <input
                    id="name-input"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!editing}
                    className="profile-input"
                    aria-label="Имя пользователя"
                  />
                </div>

                <div className="profile-field">
                  <label htmlFor="email-input">Email</label>
                  <input
                    id="email-input"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!editing}
                    className="profile-input"
                    aria-label="Email адрес"
                  />
                </div>

                <div className="profile-field">
                  <label htmlFor="phone-input">Телефон</label>
                  <input
                    id="phone-input"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!editing}
                    className="profile-input"
                    aria-label="Номер телефона"
                  />
                </div>

                <div className="profile-field">
                  <label htmlFor="city-input">Город</label>
                  <input
                    id="city-input"
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    disabled={!editing}
                    className="profile-input"
                    aria-label="Город проживания"
                  />
                </div>

                <div className="profile-field profile-field-full">
                  <label htmlFor="bio-input">О себе</label>
                  <textarea
                    id="bio-input"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    disabled={!editing}
                    className="profile-textarea"
                    placeholder="Расскажите о себе..."
                    rows="4"
                    aria-label="Биография"
                  />
                </div>
              </div>

              <div className="profile-actions">
                {!editing ? (
                  <button
                    className="button button-primary"
                    onClick={() => setEditing(true)}
                  >
                    <span>✎ Редактировать</span>
                  </button>
                ) : (
                  <>
                    <button
                      className="button button-primary"
                      onClick={handleSaveProfile}
                      disabled={loading}
                    >
                      {loading ? <span>Сохраняю...</span> : <span>✓ Сохранить</span>}
                    </button>
                    <button
                      className="button button-secondary"
                      onClick={handleCancel}
                      disabled={loading}
                    >
                      Отменить
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* SECURITY TAB */}
          {activeTab === "security" && (
            <div className="tab-content">
              <div className="security-section">
                <h2 className="section-title">Смена пароля</h2>
                <p className="section-description">Используйте надежный пароль из букв, цифр и символов</p>

                {passwordSuccess && (
                  <div className="alert alert-success" role="status">
                    <span>✓ Пароль успешно изменен</span>
                  </div>
                )}

                {passwordError && (
                  <div className="alert alert-error" role="alert">
                    <span>{passwordError}</span>
                  </div>
                )}

                <div className="password-form">
                  <div className="password-field">
                    <label htmlFor="current-pass">Текущий пароль</label>
                    <input
                      id="current-pass"
                      type="password"
                      name="current"
                      value={passwords.current}
                      onChange={handlePasswordChange}
                      className="profile-input"
                      disabled={loading}
                      aria-label="Текущий пароль"
                    />
                  </div>

                  <div className="password-field">
                    <label htmlFor="new-pass">Новый пароль</label>
                    <input
                      id="new-pass"
                      type="password"
                      name="new"
                      value={passwords.new}
                      onChange={handlePasswordChange}
                      className="profile-input"
                      disabled={loading}
                      aria-label="Новый пароль"
                    />
                  </div>

                  <div className="password-field">
                    <label htmlFor="confirm-pass">Подтвердить пароль</label>
                    <input
                      id="confirm-pass"
                      type="password"
                      name="confirm"
                      value={passwords.confirm}
                      onChange={handlePasswordChange}
                      className="profile-input"
                      disabled={loading}
                      aria-label="Подтверждение пароля"
                    />
                  </div>

                  <button
                    className="button button-primary"
                    onClick={handleChangePassword}
                    disabled={loading}
                  >
                    {loading ? "Обновляю..." : "Изменить пароль"}
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
