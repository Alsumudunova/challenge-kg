import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { listUserParticipations } from "../services/participation.service";
import { getChallengeById, listChallenges } from "../services/challenge.service";
import { reconcileStreakBreak, logDailyProgress } from "../services/progress.service";
import type { Challenge, Participation } from "../types";
import PageLoading from "../components/ui/PageLoading";
import EmptyState from "../components/ui/EmptyState";
import ChallengeCard from "../components/challenge/ChallengeCard";
import { ProgressBar, StreakBadge, XPBadge, LevelBadge } from "../components/ui/GamificationBadges";
import { xpProgressPercent } from "../utils/gamification";
import "./Dashboard.css";

interface ActiveItem {
  participation: Participation;
  challenge: Challenge;
}

export default function Dashboard() {
  const { appUser, refreshAppUser } = useAuth();
  const [items, setItems] = useState<ActiveItem[] | null>(null);
  const [suggestions, setSuggestions] = useState<Challenge[] | null>(null);
  const [error, setError] = useState(false);
  const [loggingId, setLoggingId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});

  async function load() {
    if (!appUser) return;
    setError(false);
    try {
      const participations = await listUserParticipations(appUser.id);
      const active = participations.filter((p) => p.status === "active");
      const withChallenges = await Promise.all(
        active.map(async (participation) => {
          await reconcileStreakBreak(appUser.id, participation.challengeId);
          const challenge = await getChallengeById(participation.challengeId);
          return challenge ? { participation, challenge } : null;
        })
      );
      setItems(withChallenges.filter((x): x is ActiveItem => x !== null));

      const popular = await listChallenges({ sortBy: "popular", max: 6 });
      const joinedIds = new Set(active.map((p) => p.challengeId));
      setSuggestions(popular.filter((c) => !joinedIds.has(c.id)).slice(0, 3));
    } catch (err) {
      console.error("Dashboard load failed:", err);
      setError(true);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appUser?.id]);

  async function handleLogToday(challengeId: string) {
    if (!appUser) return;
    setLoggingId(challengeId);
    try {
      await logDailyProgress({
        userId: appUser.id,
        challengeId,
        note: noteDraft[challengeId] ?? "",
      });
      setNoteDraft((prev) => ({ ...prev, [challengeId]: "" }));
      await Promise.all([load(), refreshAppUser()]);
    } finally {
      setLoggingId(null);
    }
  }

  if (!appUser) return <PageLoading />;

  return (
    <div className="container section dashboard">
      <div className="dashboard-header card">
        <div>
          <h1>Салам, {appUser.name.split(" ")[0]}! 👋</h1>
          <p>Бүгүн да бир кадам алга.</p>
        </div>
        <div className="dashboard-stats">
          <StreakBadge streak={appUser.streak} />
          <XPBadge points={appUser.points} />
          <LevelBadge level={appUser.level} />
        </div>
      </div>
      <div className="dashboard-xp-bar">
        <div className="flex-between" style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
          <span>{appUser.level}-деңгээл</span>
          <span>{xpProgressPercent(appUser.points)}%</span>
        </div>
        <ProgressBar percent={xpProgressPercent(appUser.points)} />
      </div>

      <h2 className="section-title">Бүгүнкү challenge'дер</h2>
      {error && <EmptyState icon="⚠️" title="Жүктөлгөн жок" action={<button className="btn btn-outline btn-sm" onClick={load}>Кайра аракет кылуу</button>} />}
      {!error && items === null && <PageLoading />}
      {items && items.length === 0 && (
        <EmptyState
          icon="🎯"
          title="Азырынча активдүү challenge жок"
          description="Бир challenge'ге кошулуп, бүгүн эле баштайсыз."
          action={
            <Link to="/challenges" className="btn btn-primary btn-sm">
              Challenge табуу
            </Link>
          }
        />
      )}
      {items && items.length > 0 && (
        <div className="stack">
          {items.map(({ participation, challenge }) => (
            <div key={participation.id} className="card daily-task-card">
              <div className="flex-between">
                <Link to={`/challenges/${challenge.id}`} className="daily-task-title">
                  {challenge.title}
                </Link>
                <StreakBadge streak={participation.streak} />
              </div>
              <p className="daily-task-desc">
                {challenge.dailyTask || "Бүгүнкү тапшырманы аткаргыла."} — {participation.currentDay}-күн /{" "}
                {challenge.duration}
              </p>
              <ProgressBar percent={participation.progress} />
              <textarea
                className="textarea"
                placeholder="Бүгүнкү жетишкендигиңиз тууралуу жазыңыз (милдеттүү эмес)"
                value={noteDraft[challenge.id] ?? ""}
                onChange={(e) => setNoteDraft((prev) => ({ ...prev, [challenge.id]: e.target.value }))}
              />
              <button
                className="btn btn-primary btn-block"
                disabled={loggingId === challenge.id}
                onClick={() => handleLogToday(challenge.id)}
              >
                {loggingId === challenge.id ? "Сакталууда..." : "✅ Бүгүн аткардым"}
              </button>
            </div>
          ))}
        </div>
      )}

      <h2 className="section-title" style={{ marginTop: 32 }}>
        Сунушталган challenge'дер
      </h2>
      {suggestions === null && !error && <PageLoading />}
      {suggestions && suggestions.length === 0 && <EmptyState icon="✨" title="Сунуш жок" />}
      {suggestions && suggestions.length > 0 && (
        <div className="grid grid-cards">
          {suggestions.map((c) => (
            <ChallengeCard key={c.id} challenge={c} />
          ))}
        </div>
      )}
    </div>
  );
}
