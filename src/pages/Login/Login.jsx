import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Login.css";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const togglePassword = () => setShowPassword(!showPassword);

  const handleSubmit = (e) => {
    e.preventDefault();

    // ⬇️ Интеграция с нашим AuthContext
    login({
      email: form.email,
    });

    navigate("/profile");
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h1 className="login-title">Вход в систему</h1>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Логин
            <input
              type="email"
              name="email"
              placeholder="Введите почту"
              value={form.email}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Пароль
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Введите пароль"
              value={form.password}
              onChange={handleChange}
              required
            />
          </label>

          <label className="show-password">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={togglePassword}
            />
            Показать пароль
          </label>

          <button type="submit" className="login-btn">
            Войти
          </button>
        </form>

        <p className="auth-link">
          Нет аккаунта? <a onClick={() => navigate("/register")}>Зарегистрироваться</a>
        </p>
      </div>
    </div>
  );
}
