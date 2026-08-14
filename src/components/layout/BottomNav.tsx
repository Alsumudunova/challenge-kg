import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./BottomNav.css";

const items = [
  { to: "/", label: "Башкы", icon: "🏠", end: true },
  { to: "/challenges", label: "Challenge", icon: "🔥", end: false },
  { to: "/leaderboard", label: "Рейтинг", icon: "🏆", end: false },
  { to: "/notifications", label: "Билдирүү", icon: "🔔", end: false },
  { to: "/profile", label: "Профиль", icon: "👤", end: false },
];

export default function BottomNav() {
  const { firebaseUser } = useAuth();

  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      {items.map((item) => {
        const requiresAuth = item.to === "/profile" || item.to === "/notifications";
        const target = requiresAuth && !firebaseUser ? "/login" : item.to;
        return (
          <NavLink
            key={item.to}
            to={target}
            end={item.end}
            className={({ isActive }) => `bottom-nav-item${isActive ? " active" : ""}`}
          >
            <span className="bottom-nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
