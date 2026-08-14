import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listChallenges } from "../services/challenge.service";
import { getGlobalLeaderboard } from "../services/user.service";
import type { Challenge, AppUser } from "../types";
import ChallengeCard from "../components/challenge/ChallengeCard";
import PageLoading from "../components/ui/PageLoading";
import EmptyState from "../components/ui/EmptyState";
import { CATEGORY_LABELS_KY, categoryEmoji } from "../utils/gamification";
import "./Landing.css";

const CATEGORIES = Object.keys(CATEGORY_LABELS_KY);

export default function Landing() {
  const [challenges, setChallenges] = useState<Challenge[] | null>(null);
  const [leaders, setLeaders] = useState<AppUser[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      listChallenges({ sortBy: "popular", max: 6 }),
      getGlobalLeaderboard(3),
    ])
      .then(([c, l]) => {
        if (cancelled) return;
        setChallenges(c);
        setLeaders(l);
      })
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="landing">
      <section className="hero">
        <div className="container hero-inner">
          <h1>
            ӨЗҮҢДҮ СЫНA.
            <br />
            КҮН САЙЫН ӨС.
          </h1>
          <p>Challenge'ге кошул жана жаңы версияңды түз.</p>
          <div className="hero-actions">
            <Link to="/challenges" className="btn btn-primary">
              Challenge табуу
            </Link>
            <Link to="/challenges/create" className="btn btn-outline hero-btn-outline">
              Challenge түзүү
            </Link>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="flex-between">
          <h2 className="section-title">Популярдуу Challenge</h2>
          <Link to="/challenges" style={{ fontSize: 14, fontWeight: 700, color: "var(--color-orange)" }}>
            Баарын көрүү →
          </Link>
        </div>
        {error && <EmptyState icon="⚠️" title="Жүктөлгөн жок" description="Интернетти текшерип, кайра аракет кылыңыз." />}
        {!error && challenges === null && <PageLoading />}
        {challenges !== null && challenges.length === 0 && (
          <EmptyState icon="🔥" title="Азырынча challenge жок" description="Биринчи болуп challenge түзүп көр!" />
        )}
        {challenges && challenges.length > 0 && (
          <div className="grid grid-cards">
            {challenges.map((c) => (
              <ChallengeCard key={c.id} challenge={c} />
            ))}
          </div>
        )}
      </section>

      <section className="section bg-light">
        <div className="container">
          <h2 className="section-title">Категориялар</h2>
          <div className="category-row">
            {CATEGORIES.map((cat) => (
              <Link key={cat} to={`/challenges?category=${cat}`} className="category-pill">
                <span className="category-pill-emoji">{categoryEmoji(cat)}</span>
                {CATEGORY_LABELS_KY[cat]}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section container">
        <h2 className="section-title">Кыргызстандагы рейтинг</h2>
        {leaders === null && !error && <PageLoading />}
        {leaders && leaders.length === 0 && (
          <EmptyState icon="🏆" title="Рейтинг азырынча бош" />
        )}
        {leaders && leaders.length > 0 && (
          <ol className="leader-preview card">
            {leaders.map((u, i) => (
              <li key={u.id} className="leader-preview-row">
                <span className="leader-rank">{i + 1}</span>
                <span className="leader-name">{u.name}</span>
                <span className="badge badge-orange">⭐ {u.points} XP</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
