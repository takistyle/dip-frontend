import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Header.css";

/**
 * Header Component - Navigation and Authentication
 * Displays main navigation menu and login/register buttons
 */
export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="header-top">
      <div className="header-inner">
        {/* Main Navigation Menu */}
        <nav className="main-nav">
          <NavLink to="/">О проекте</NavLink>
          <NavLink to="/indicators">Показатели</NavLink>
          <NavLink to="/dashboard">Дашборд</NavLink>
          <NavLink to="/test">Тестирование</NavLink>
          <NavLink to="/reports">Отчёты</NavLink>
          {user && <NavLink to="/profile">Профиль</NavLink>}
        </nav>

        {/* Auth Buttons */}
        <div className="header-sub">
          <div className="header-sub-inner">
            {!user ? (
              <>
                <Link to="/login" className="btn login">
                  Войти
                </Link>
                <Link to="/register" className="btn register">
                  Зарегистрироваться
                </Link>
              </>
            ) : (
              <button className="btn login" onClick={logout}>
                Выйти
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
