import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Register.css";

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    fullname: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      alert("Пароли не совпадают");
      return;
    }

    const newUser = {
      name: form.fullname,
      email: form.email,
    };

    login(newUser);
    navigate("/profile");
  };

  return (
    <div className="register-wrapper">
      <div className="register-card">
        <h1 className="register-title">Регистрация</h1>

        <form className="register-form" onSubmit={handleSubmit}>
          <label>
            Имя пользователя
            <input
              type="text"
              name="fullname"
              placeholder="Введите имя пользователя"
              value={form.fullname}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Email
            <input
              type="email"
              name="email"
              placeholder="Введите email"

              value={form.email}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Пароль
            <input
              type="password"
              name="password"
              placeholder="Введите пароль"
              value={form.password}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Подтвердите пароль
            <input
              type="password"
              name="confirmPassword"
              placeholder="Повторите пароль"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />
          </label>

          <button type="submit" className="register-btn">
            ЗАРЕГИСТРИРОВАТЬСЯ
          </button>
        </form>

        <p className="auth-link">
          Уже есть аккаунт? <a onClick={() => navigate("/login")}>Войти</a>
        </p>
      </div>
    </div>
  );
}
