import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getGlobalLeaderboard, getUserById } from "../services/user.service";
import { listChallenges } from "../services/challenge.service";
import { listChallengeParticipations } from "../services/participation.service";
import type { AppUser, Challenge, Participation } from "../types";
import PageLoading from "../components/ui/PageLoading";
import EmptyState from "../components/ui/EmptyState";
import ErrorState from "../components/ui/ErrorState";
import "./Leaderboard.css";

type Tab = "global" | "challenge";

export default function Leaderboard() {
  const { appUser } = useAuth();
  const [tab, setTab] = useState<Tab>("global");

  const [globalLeaders, setGlobalLeaders] = useState<AppUser[] | null>(null);
  const [error, setError] = useState(false);

  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [selectedChallenge, setSelectedChallenge] = useState<string>("");
  const [challengeLeaders, setChallengeLeaders] = useState<
    { participation: Participation; user: AppUser | null }[] | null
  >(null);

  useEffect(() => {
    getGlobalLeaderboard(50)
      .then(setGlobalLeaders)
      .catch(() => setError(true));
    listChallenges({ sortBy: "popular", max: 30 }).then((list) => {
      setChallenges(list);
      if (list.length > 0) setSelectedChallenge(list[0].id);
    });
  }, []);

  useEffect(() => {
    if (tab !== "challenge" || !selectedChallenge) return;
    setChallengeLeaders(null);
    listChallengeParticipations(selectedChallenge).then(async (parts) => {
      const top = parts.slice(0, 30);
      const withUsers = await Promise.all(
        top.map(async (p) => ({ participation: p, user: await getUserById(p.userId) }))
      );
      setChallengeLeaders(withUsers);
    });
  }, [tab, selectedChallenge]);

  return (
    <div className="container section leaderboard-page">
      <h1 className="section-title">Рейтинг</h1>

      <div className="sort-row">
        <button className={`chip${tab === "global" ? " active" : ""}`} onClick={() => setTab("global")}>
          🇰🇬 Кыргызстан
        </button>
        <button className={`chip${tab === "challenge" ? " active" : ""}`} onClick={() => setTab("challenge")}>
          🎯 Challenge боюнча
        </button>
      </div>

      {tab === "global" && (
        <>
          {error && <ErrorState />}
          {!error && globalLeaders === null && <PageLoading />}
          {globalLeaders && globalLeaders.length === 0 && <EmptyState icon="🏆" title="Рейтинг азырынча бош" />}
          {globalLeaders && globalLeaders.length > 0 && (
            <ol className="leaderboard-list card">
              {globalLeaders.map((u, i) => (
                <li key={u.id} className={`leaderboard-row${u.id === appUser?.id ? " me" : ""}`}>
                  <span className={`leader-rank${i < 3 ? " top3" : ""}`}>{i + 1}</span>
                  <div className="leaderboard-avatar">
                    {u.photoURL ? <img src={u.photoURL} alt={u.name} /> : <span>{u.name.charAt(0).toUpperCase()}</span>}
                  </div>
                  <div className="leaderboard-name-col">
                    <strong>{u.name}</strong>
                    <span>🔥 {u.streak} streak</span>
                  </div>
                  <span className="badge badge-orange">⭐ {u.points} XP</span>
                </li>
              ))}
            </ol>
          )}
        </>
      )}

      {tab === "challenge" && (
        <>
          <select
            className="select"
            value={selectedChallenge}
            onChange={(e) => setSelectedChallenge(e.target.value)}
            style={{ marginBottom: 16 }}
          >
            {challenges.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          {challengeLeaders === null && <PageLoading />}
          {challengeLeaders && challengeLeaders.length === 0 && (
            <EmptyState icon="🎯" title="Бул challenge'де катышуучу жок" />
          )}
          {challengeLeaders && challengeLeaders.length > 0 && (
            <ol className="leaderboard-list card">
              {challengeLeaders.map(({ participation, user }, i) => (
                <li key={participation.id} className={`leaderboard-row${participation.userId === appUser?.id ? " me" : ""}`}>
                  <span className={`leader-rank${i < 3 ? " top3" : ""}`}>{i + 1}</span>
                  <div className="leaderboard-avatar">
                    {user?.photoURL ? (
                      <img src={user.photoURL} alt={user.name} />
                    ) : (
                      <span>{(user?.name ?? "U").charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="leaderboard-name-col">
                    <strong>{user?.name ?? "Колдонуучу"}</strong>
                    <span>🔥 {participation.streak} streak</span>
                  </div>
                  <span className="badge badge-orange">{participation.progress}%</span>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </div>
  );
}
