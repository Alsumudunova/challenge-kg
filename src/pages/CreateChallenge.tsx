import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { createChallenge } from "../services/challenge.service";
import type { ChallengeCategory, ChallengeVisibility } from "../types";
import { CATEGORY_LABELS_KY } from "../utils/gamification";
import "./CreateChallenge.css";

export default function CreateChallenge() {
  const { appUser } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ChallengeCategory>("sport");
  const [duration, setDuration] = useState(21);
  const [dailyTask, setDailyTask] = useState("");
  const [visibility, setVisibility] = useState<ChallengeVisibility>("public");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function validate(): string | null {
    if (title.trim().length < 3) return "Аталышы кеминде 3 белгиден турушу керек.";
    if (description.trim().length < 10) return "Сүрөттөмө кеминде 10 белгиден турушу керек.";
    if (duration < 1 || duration > 365) return "Узактыгы 1ден 365 күнгө чейин болушу керек.";
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!appUser) return;
    const validationError = validate();
    setError(validationError);
    if (validationError) return;

    setLoading(true);
    try {
      const id = await createChallenge({
        title: title.trim(),
        description: description.trim(),
        category,
        duration,
        dailyTask: dailyTask.trim(),
        visibility,
        coverImage: null,
        authorId: appUser.id,
        authorName: appUser.name,
        authorPhotoURL: appUser.photoURL,
      });
      navigate(`/challenges/${id}`);
    } catch (err) {
      console.error("CreateChallenge submit failed:", err);
      setError("Challenge түзүлгөн жок. Кайра аракет кылыңыз.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container section create-challenge">
      <h1 className="section-title">Challenge түзүү</h1>
      {error && <div className="form-error-banner">{error}</div>}

      <form onSubmit={handleSubmit} className="card create-challenge-form" noValidate>
        <div className="field">
          <label htmlFor="title">Аталышы</label>
          <input id="title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="21 күндүк эрте туруу" />
        </div>

        <div className="field">
          <label htmlFor="description">Сүрөттөмө / эрежелер</label>
          <textarea
            id="description"
            className="textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Challenge эмне тууралуу, эрежелери кандай..."
          />
        </div>

        <div className="field">
          <label htmlFor="category">Категория</label>
          <select id="category" className="select" value={category} onChange={(e) => setCategory(e.target.value as ChallengeCategory)}>
            {Object.entries(CATEGORY_LABELS_KY).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="duration">Узактыгы (күн)</label>
          <input
            id="duration"
            type="number"
            min={1}
            max={365}
            className="input"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
          />
        </div>

        <div className="field">
          <label htmlFor="dailyTask">Күнүмдүк тапшырма</label>
          <input
            id="dailyTask"
            className="input"
            value={dailyTask}
            onChange={(e) => setDailyTask(e.target.value)}
            placeholder="Мисалы: 30 мүнөт окуу"
          />
        </div>

        <div className="field">
          <label htmlFor="visibility">Көрүнүшү</label>
          <select id="visibility" className="select" value={visibility} onChange={(e) => setVisibility(e.target.value as ChallengeVisibility)}>
            <option value="public">Ачык — баары көрөт</option>
            <option value="private">Жабык — шилтеме менен гана</option>
          </select>
        </div>

        <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
          {loading ? "Түзүлүүдө..." : "Challenge түзүү"}
        </button>
      </form>
    </div>
  );
}
