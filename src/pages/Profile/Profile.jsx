import { useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";
import "./Profile.css";

export default function Profile() {
  const { user } = useAuth();
  const { t } = useTranslation();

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

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePhone = (phone) => /^\+?[\d\s\-()]{10,}$/.test(phone);

  const handleSaveProfile = async () => {
    setError("");

    if (!formData.name.trim()) {
      setError(t("profile.errorNameEmpty"));
      return;
    }
    if (!validateEmail(formData.email)) {
      setError(t("profile.errorEmail"));
      return;
    }
    if (formData.phone && !validatePhone(formData.phone)) {
      setError(t("profile.errorPhone"));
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
      setError(t("profile.errorSave"));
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
    } catch (err) {
      setPasswordError(t("profile.passwordErrorSave"));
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

  const tabs = [
    { id: "info", label: t("profile.tabInfo") },
    { id: "security", label: t("profile.tabSecurity") },
  ];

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
              <span>{t("profile.successMsg")}</span>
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
                    disabled={!editing}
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
                    <span>{t("profile.editBtn")}</span>
                  </button>
                ) : (
                  <>
                    <button
                      className="button button-primary"
                      onClick={handleSaveProfile}
                      disabled={loading}
                    >
                      <span>
                        {loading
                          ? t("profile.savingBtn")
                          : t("profile.saveBtn")}
                      </span>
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

          {/* SECURITY TAB */}
          {activeTab === "security" && (
            <div className="tab-content">
              <div className="security-section">
                <h2 className="section-title">{t("profile.securityTitle")}</h2>
                <p className="section-description">{t("profile.securityDesc")}</p>

                {passwordSuccess && (
                  <div className="alert alert-success" role="status">
                    <span>{t("profile.passwordSuccessMsg")}</span>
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
