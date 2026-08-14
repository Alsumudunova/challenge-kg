import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginWithEmail, loginWithGoogle } from "../services/auth.service";
import { isValidEmail } from "../utils/validation";
import { firebaseErrorToMessage } from "../utils/validation";
import "./AuthPages.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? "/dashboard";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isValidEmail(email)) {
      setError("Email туура эмес форматта.");
      return;
    }
    if (password.length === 0) {
      setError("Сырсөздү киргизиңиз.");
      return;
    }
    setLoading(true);
    try {
      await loginWithEmail(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(firebaseErrorToMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    setLoading(true);
    try {
      await loginWithGoogle();
      navigate(from, { replace: true });
    } catch (err) {
      setError(firebaseErrorToMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <h1 className="auth-title">Кирүү</h1>
        <p className="auth-subtitle">Challenge KG'ге кош келдиң!</p>

        {error && <div className="form-error-banner">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              className="input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sen@example.com"
            />
          </div>
          <div className="field">
            <label htmlFor="password">Сырсөз</label>
            <input
              id="password"
              className="input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <div className="flex-between" style={{ marginBottom: 16 }}>
            <span />
            <Link to="/reset-password" style={{ fontSize: 13, color: "var(--color-orange)", fontWeight: 700 }}>
              Сырсөздү унуттуңузбу?
            </Link>
          </div>
          <button className="btn btn-primary btn-block" disabled={loading} type="submit">
            {loading ? "Күтө туруңуз..." : "Кирүү"}
          </button>
        </form>

        <div className="auth-divider">же</div>

        <button className="btn btn-google btn-block" onClick={handleGoogle} disabled={loading}>
          🔵 Google менен кирүү
        </button>

        <p className="auth-footer-text">
          Аккаунтуңуз жокпу? <Link to="/register">Катталуу</Link>
        </p>
      </div>
    </div>
  );
}
