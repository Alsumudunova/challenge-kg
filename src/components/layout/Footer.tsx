import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="app-footer">
      <div className="container footer-inner">
        <div>
          <div className="navbar-logo footer-logo">
            CHALLENGE <span>KG</span>
          </div>
          <p>Сына • Өс • Жетиш</p>
        </div>
        <div className="footer-links">
          <Link to="/challenges">Challenge'дер</Link>
          <Link to="/leaderboard">Рейтинг</Link>
          <Link to="/challenges/create">Challenge түзүү</Link>
        </div>
        <p className="footer-copy">© {new Date().getFullYear()} Challenge KG</p>
      </div>
    </footer>
  );
}
