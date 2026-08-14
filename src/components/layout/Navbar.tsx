import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { logout } from "../../services/auth.service";
import "./Navbar.css";

export default function Navbar() {
  const { firebaseUser, appUser } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo">
          CHALLENGE <span>KG</span>
        </Link>

        <nav className="navbar-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
            Башкы бет
          </NavLink>
          <NavLink to="/challenges" className={({ isActive }) => (isActive ? "active" : "")}>
            Challenge
          </NavLink>
          <NavLink to="/leaderboard" className={({ isActive }) => (isActive ? "active" : "")}>
            Рейтинг
          </NavLink>
        </nav>

        <div className="navbar-actions">
          {firebaseUser ? (
            <>
              <Link to="/notifications" className="navbar-icon-btn" aria-label="Билдирүүлөр">
                🔔
              </Link>
              <Link to="/profile" className="navbar-avatar">
                {appUser?.photoURL ? (
                  <img src={appUser.photoURL} alt={appUser.name} />
                ) : (
                  <span>{(appUser?.name ?? "U").charAt(0).toUpperCase()}</span>
                )}
              </Link>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                Чыгуу
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Кирүү
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Катталуу
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
