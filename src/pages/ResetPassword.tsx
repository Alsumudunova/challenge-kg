import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { resetPassword } from "../services/auth.service";
import { isValidEmail, firebaseErrorToMessage } from "../utils/validation";
import "./AuthPages.css";

export default function ResetPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isValidEmail(email)) {
      setError("Email туура эмес форматта.");
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      setError(firebaseErrorToMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <h1 className="auth-title">Сырсөздү калыбына келтирүү</h1>
        <p className="auth-subtitle">Email'иңизге шилтеме жиберебиз.</p>

        {error && <div className="form-error-banner">{error}</div>}

        {sent ? (
          <div className="state-block">
            <div className="state-icon">📧</div>
            <p>Шилтеме {email} дарегине жөнөтүлдү. Почтаңызды текшериңиз.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="sen@example.com" />
            </div>
            <button className="btn btn-primary btn-block" disabled={loading} type="submit">
              {loading ? "Жиберилүүдө..." : "Шилтеме жиберүү"}
            </button>
          </form>
        )}

        <p className="auth-footer-text">
          <Link to="/login">← Кирүүгө кайтуу</Link>
        </p>
      </div>
    </div>
  );
}
