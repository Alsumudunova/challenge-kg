import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { updateUserProfile } from "../services/user.service";
import { listAchievements, isAchievementUnlocked } from "../services/achievement.service";
import { listChallengesByAuthor } from "../services/challenge.service";
import type { Achievement, Challenge } from "../types";
import { StreakBadge, XPBadge, LevelBadge, ProgressBar } from "../components/ui/GamificationBadges";
import EmptyState from "../components/ui/EmptyState";
import { isValidUsername } from "../utils/validation";
import { xpProgressPercent } from "../utils/gamification";
import "./Profile.css";

export default function Profile() {
  const { appUser, refreshAppUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [ownChallenges, setOwnChallenges] = useState<Challenge[] | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!appUser) return;
    setName(appUser.name);
    setUsername(appUser.username);
    setBio(appUser.bio);
    listAchievements().then(setAchievements).catch(() => setAchievements([]));
    listChallengesByAuthor(appUser.id).then(setOwnChallenges).catch(() => setOwnChallenges([]));
  }, [appUser?.id]);

  if (!appUser) return null;

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!appUser) return;
    setError(null);
    if (!isValidUsername(username)) {
      setError("Username 3-20 белги, тамга/сан/_ гана.");
      return;
    }
    setSaving(true);
    try {
      await updateUserProfile(appUser.id, { name: name.trim(), username: username.trim(), bio: bio.trim() });
      await refreshAppUser();
      setEditing(false);
    } catch (err) {
      console.error("Profile save failed:", err);
      setError("Сакталган жок. Кайра аракет кылыңыз.");
    } finally {
      setSaving(false);
    }
  }

  const referralLink = `${window.location.origin}/register?ref=${appUser.referralCode}`;

  async function copyReferral() {
    await navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="container section profile-page">
      <div className="card profile-header">
        <div className="profile-avatar-wrap">
          <div className="profile-avatar">
            {appUser.photoURL ? (
              <img src={appUser.photoURL} alt={appUser.name} />
            ) : (
              <span>{appUser.name.charAt(0).toUpperCase()}</span>
            )}
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="profile-edit-form">
            {error && <div className="form-error-banner">{error}</div>}
            <div className="field">
              <label htmlFor="name">Атыңыз</label>
              <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="username">Username</label>
              <input id="username" className="input" value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="bio">Bio</label>
              <textarea id="bio" className="textarea" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Өзүң тууралуу кыскача..." />
            </div>
            <div className="flex-row">
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? "Сакталууда..." : "Сактоо"}
              </button>
              <button className="btn btn-outline" type="button" onClick={() => setEditing(false)}>
                Жокко чыгаруу
              </button>
            </div>
          </form>
        ) : (
          <>
            <h1 className="profile-name">{appUser.name}</h1>
            <p className="profile-username">@{appUser.username}</p>
            {appUser.bio && <p className="profile-bio">{appUser.bio}</p>}
            <button className="btn btn-outline btn-sm" onClick={() => setEditing(true)}>
              Профилди түзөтүү
            </button>
          </>
        )}
      </div>

      <div className="profile-stats-row">
        <StreakBadge streak={appUser.streak} />
        <XPBadge points={appUser.points} />
        <LevelBadge level={appUser.level} />
      </div>
      <div style={{ margin: "10px 0 24px" }}>
        <ProgressBar percent={xpProgressPercent(appUser.points)} />
      </div>

      <div className="profile-quickstats card">
        <div>
          <strong>{appUser.completedChallengesCount}</strong>
          <span>аяктаган</span>
        </div>
        <div>
          <strong>{appUser.longestStreak}</strong>
          <span>эң узун streak</span>
        </div>
        <div>
          <strong>{ownChallenges?.length ?? 0}</strong>
          <span>түзгөн</span>
        </div>
      </div>

      <div className="card referral-card">
        <p>🔗 Досторуңду чакыр, экөөң тең XP аласыңар!</p>
        <div className="flex-row">
          <input className="input" readOnly value={referralLink} />
          <button className="btn btn-primary btn-sm" onClick={copyReferral}>
            {copied ? "✅" : "Копия"}
          </button>
        </div>
      </div>

      <h2 className="section-title" style={{ marginTop: 28 }}>
        Жетишкендиктер
      </h2>
      {achievements.length === 0 ? (
        <EmptyState icon="🏅" title="Азырынча жетишкендик жок" />
      ) : (
        <div className="badges-grid">
          {achievements.map((a) => {
            const unlocked = isAchievementUnlocked(a, appUser);
            return (
              <div key={a.id} className={`badge-tile${unlocked ? " unlocked" : ""}`} title={a.description}>
                <span className="badge-tile-icon">{a.icon || "🏅"}</span>
                <span className="badge-tile-title">{a.title}</span>
              </div>
            );
          })}
        </div>
      )}

      <h2 className="section-title" style={{ marginTop: 28 }}>
        Түзгөн challenge'дерим
      </h2>
      {ownChallenges === null ? null : ownChallenges.length === 0 ? (
        <EmptyState icon="📝" title="Азырынча challenge түзгөн жоксуз" />
      ) : (
        <ul className="own-challenge-list">
          {ownChallenges.map((c) => (
            <li key={c.id} className="card own-challenge-row">
              <Link to={`/challenges/${c.id}`}>{c.title}</Link>
              <span className="badge badge-navy">{c.participantsCount} катышуучу</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
