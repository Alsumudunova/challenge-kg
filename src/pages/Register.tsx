import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerWithEmail, loginWithGoogle } from "../services/auth.service";
import { isValidEmail, isValidPassword, isValidUsername, firebaseErrorToMessage } from "../utils/validation";
import "./AuthPages.css";

export default function Register() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function validate(): string | null {
    if (name.trim().length < 2) return "Атыңызды толук киргизиңиз.";
    if (!isValidUsername(username)) return "Username 3-20 белги, тамга/сан/_ гана.";
    if (!isValidEmail(email)) return "Email туура эмес форматта.";
    if (!isValidPassword(password)) return "Сырсөз кеминде 6 белгиден турушу керек.";
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationError = validate();
    setError(validationError);
    if (validationError) return;
    setLoading(true);
    try {
      await registerWithEmail({ name, username, email, password });
      navigate("/dashboard", { replace: true });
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
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(firebaseErrorToMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <h1 className="auth-title">Катталуу</h1>
        <p className="auth-subtitle">Өзүңдү сына, күн сайын өс.</p>

        {error && <div className="form-error-banner">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="name">Атыңыз</label>
            <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Айгерим Асанова" />
          </div>
          <div className="field">
            <label htmlFor="username">Username</label>
            <input id="username" className="input" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="aigerim_kg" />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="sen@example.com" />
          </div>
          <div className="field">
            <label htmlFor="password">Сырсөз</label>
            <input id="password" className="input" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="кеминде 6 белги" />
          </div>
          <button className="btn btn-primary btn-block" disabled={loading} type="submit">
            {loading ? "Түзүлүүдө..." : "Катталуу"}
          </button>
        </form>

        <div className="auth-divider">же</div>

        <button className="btn btn-google btn-block" onClick={handleGoogle} disabled={loading}>
          🔵 Google менен катталуу
        </button>

        <p className="auth-footer-text">
          Аккаунтуңуз барбы? <Link to="/login">Кирүү</Link>
        </p>
      </div>
    </div>
  );
}
