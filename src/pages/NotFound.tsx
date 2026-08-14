import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container state-block" style={{ minHeight: "50vh" }}>
      <div className="state-icon">🧭</div>
      <h1>404</h1>
      <p>Бул бет табылган жок.</p>
      <Link to="/" className="btn btn-primary btn-sm">
        Башкы бетке кайтуу
      </Link>
    </div>
  );
}
