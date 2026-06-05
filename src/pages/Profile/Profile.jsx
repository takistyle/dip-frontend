import { useEffect, useState, useCallback } from "react";
import { authApi } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import "./Profile.css";

function normalizeOrganization(data) {
  if (Array.isArray(data)) {
    return data[0] || null;
  }

  if (Array.isArray(data?.results)) {
    return data.results[0] || null;
  }

  return data && typeof data === "object" ? data : null;
}

function buildProfileData(user, organization) {
  return {
    name: user?.name || user?.username || "",
    email: organization?.email || user?.email || "",
    phone: organization?.phone || user?.phone || "",
    city: organization?.city || user?.city || "",
    bio: user?.bio || "",
    avatar: user?.avatar || null,
  };
}

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [activeTab, setActiveTab] = useState("info");
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState("");
  const [profileData, setProfileData] = useState(() => buildProfileData(user));
  const [formData, setFormData] = useState(() => buildProfileData(user));

  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setProfileLoading(true);

      try {
        const organization = normalizeOrganization(
          await authApi.getOrganization()
        );
        const nextProfile = buildProfileData(user, organization);

        if (!active) return;

        setProfileData(nextProfile);
        setFormData(nextProfile);
        setError("");
      } catch (loadError) {
        if (!active) return;

        const fallbackProfile = buildProfileData(user);
        setProfileData(fallbackProfile);
        setFormData(fallbackProfile);
        console.warn("Load profile error:", loadError);
      } finally {
        if (active) {
          setProfileLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [user]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  }, []);

  const validatePhone = (phone) => {
    const regex = /^\+?[\d\s\-()]{10,}$/;
    return regex.test(phone);
  };

  const handleSaveProfile = async () => {
    const trimmedName = formData.name.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedCity = formData.city.trim();
    const trimmedBio = formData.bio.trim();

    setError("");

    if (!trimmedName) {
      setError("Имя не может быть пустым");
      return;
    }

    if (trimmedPhone && !validatePhone(trimmedPhone)) {
      setError("Некорректный номер телефона");
      return;
    }

    setLoading(true);

    try {
      const organization = normalizeOrganization(
        await authApi.updateOrganization({
          phone: trimmedPhone,
          city: trimmedCity,
        })
      );

      const nextProfile = {
        ...formData,
        name: trimmedName,
        phone: organization?.phone ?? trimmedPhone,
        city: organization?.city ?? trimmedCity,
        email: organization?.email || profileData.email || formData.email,
        bio: trimmedBio,
      };

      setProfileData(nextProfile);
      setFormData(nextProfile);
      updateUser({
        ...(user || {}),
        name: nextProfile.name,
        email: nextProfile.email,
        phone: nextProfile.phone,
        city: nextProfile.city,
        bio: nextProfile.bio,
        avatar: nextProfile.avatar,
      });
      setEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (saveError) {
      console.error("Save profile error:", saveError);
      setError(
        saveError?.message || "Ошибка при сохранении профиля. Попробуйте позже."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    setPasswordError("");
    setPasswordSuccess(false);

    if (!passwords.current || !passwords.new || !passwords.confirm) {
      setPasswordError(t("profile.passwordErrorAllFields"));
      return;
    }
    if (passwords.new.length < 8) {
      setPasswordError(t("profile.passwordErrorMinLength"));
      return;
    }
    if (passwords.new !== passwords.confirm) {
      setPasswordError(t("profile.passwordErrorMismatch"));
      return;
    }
    if (passwords.current === passwords.new) {
      setPasswordError(t("profile.passwordErrorSameAsOld"));
      return;
    }

    setLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setPasswords({ current: "", new: "", confirm: "" });
      setPasswordSuccess(true);
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (passwordChangeError) {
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

  if (profileLoading) {
    return (
      <div className="profile-wrapper" role="main">
        <div className="profile-container">
          <div className="profile-card" data-reveal>
            <div className="tab-content">
              <div className="section-description">Загрузка профиля...</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
              <h1 className="profile-title">{profileData.name || "Профиль"}</h1>
              <p className="profile-subtitle">{profileData.email || "—"}</p>
            </div>
          </div>

          <div className="profile-tabs">
            {tabs.map((tab) => (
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
              <span>Профиль успешно обновлен</span>
            </div>
          )}

          {error && (
            <div className="alert alert-error" role="alert">
              <span>{error}</span>
            </div>
          )}

          {activeTab === "info" && (
            <div className="tab-content">
              <div className="profile-grid">
                <div className="profile-field">
                  <label htmlFor="name-input">{t("profile.fieldName")}</label>
                  <input
                    id="name-input"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!editing}
                    className="profile-input"
                    aria-label={t("profile.fieldName")}
                  />
                </div>

                <div className="profile-field">
                  <label htmlFor="email-input">{t("profile.fieldEmail")}</label>
                  <input
                    id="email-input"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled
                    className="profile-input"
                    aria-label={t("profile.fieldEmail")}
                  />
                </div>

                <div className="profile-field">
                  <label htmlFor="phone-input">{t("profile.fieldPhone")}</label>
                  <input
                    id="phone-input"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!editing}
                    className="profile-input"
                    aria-label={t("profile.fieldPhone")}
                  />
                </div>

                <div className="profile-field">
                  <label htmlFor="city-input">{t("profile.fieldCity")}</label>
                  <input
                    id="city-input"
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    disabled={!editing}
                    className="profile-input"
                    aria-label={t("profile.fieldCity")}
                  />
                </div>

                <div className="profile-field profile-field-full">
                  <label htmlFor="bio-input">{t("profile.fieldBio")}</label>
                  <textarea
                    id="bio-input"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    disabled={!editing}
                    className="profile-textarea"
                    placeholder={t("profile.bioPlaceholder")}
                    rows="4"
                    aria-label={t("profile.fieldBio")}
                  />
                </div>
              </div>

              <div className="profile-actions">
                {!editing ? (
                  <button
                    className="button button-primary"
                    onClick={() => setEditing(true)}
                  >
                    <span>Редактировать</span>
                  </button>
                ) : (
                  <>
                    <button
                      className="button button-primary"
                      onClick={handleSaveProfile}
                      disabled={loading}
                    >
                      {loading ? <span>Сохраняю...</span> : <span>Сохранить</span>}
                    </button>
                    <button
                      className="button button-secondary"
                      onClick={handleCancel}
                      disabled={loading}
                    >
                      {t("profile.cancelBtn")}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="tab-content">
              <div className="security-section">
                <h2 className="section-title">Смена пароля</h2>
                <p className="section-description">
                  Используйте надежный пароль из букв, цифр и символов
                </p>

                {passwordSuccess && (
                  <div className="alert alert-success" role="status">
                    <span>Пароль успешно изменен</span>
                  </div>
                )}

                {passwordError && (
                  <div className="alert alert-error" role="alert">
                    <span>{passwordError}</span>
                  </div>
                )}

                <div className="password-form">
                  <div className="password-field">
                    <label htmlFor="current-pass">
                      {t("profile.currentPassword")}
                    </label>
                    <input
                      id="current-pass"
                      type="password"
                      name="current"
                      value={passwords.current}
                      onChange={handlePasswordChange}
                      className="profile-input"
                      disabled={loading}
                      aria-label={t("profile.currentPassword")}
                    />
                  </div>

                  <div className="password-field">
                    <label htmlFor="new-pass">
                      {t("profile.newPassword")}
                    </label>
                    <input
                      id="new-pass"
                      type="password"
                      name="new"
                      value={passwords.new}
                      onChange={handlePasswordChange}
                      className="profile-input"
                      disabled={loading}
                      aria-label={t("profile.newPassword")}
                    />
                  </div>

                  <div className="password-field">
                    <label htmlFor="confirm-pass">
                      {t("profile.confirmPassword")}
                    </label>
                    <input
                      id="confirm-pass"
                      type="password"
                      name="confirm"
                      value={passwords.confirm}
                      onChange={handlePasswordChange}
                      className="profile-input"
                      disabled={loading}
                      aria-label={t("profile.confirmPassword")}
                    />
                  </div>

                  <button
                    className="button button-primary"
                    onClick={handleChangePassword}
                    disabled={loading}
                  >
                    {loading
                      ? t("profile.changingPasswordBtn")
                      : t("profile.changePasswordBtn")}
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
