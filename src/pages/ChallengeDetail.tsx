import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getChallengeById, deleteChallenge } from "../services/challenge.service";
import {
  getParticipation,
  joinChallenge,
  leaveChallenge,
  listChallengeParticipations,
} from "../services/participation.service";
import { logDailyProgress, reconcileStreakBreak } from "../services/progress.service";
import { addComment, listComments } from "../services/comment.service";
import type { Challenge, Comment, Participation } from "../types";
import PageLoading from "../components/ui/PageLoading";
import ErrorState from "../components/ui/ErrorState";
import EmptyState from "../components/ui/EmptyState";
import { ProgressBar, StreakBadge } from "../components/ui/GamificationBadges";
import { CATEGORY_LABELS_KY, categoryEmoji } from "../utils/gamification";
import "./ChallengeDetail.css";

export default function ChallengeDetail() {
  const { id } = useParams<{ id: string }>();
  const { appUser } = useAuth();
  const navigate = useNavigate();

  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [participation, setParticipation] = useState<Participation | null>(null);
  const [participants, setParticipants] = useState<Participation[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [commentText, setCommentText] = useState("");
  const [shareCopied, setShareCopied] = useState(false);

  async function load() {
    if (!id) return;
    setError(false);
    try {
      const c = await getChallengeById(id);
      setChallenge(c);
      const [parts, cmts] = await Promise.all([
        listChallengeParticipations(id),
        listComments(id),
      ]);
      setParticipants(parts);
      setComments(cmts);
      if (appUser) {
        await reconcileStreakBreak(appUser.id, id);
        const p = await getParticipation(appUser.id, id);
        setParticipation(p);
      }
    } catch (err) {
      console.error("ChallengeDetail load failed:", err);
      setError(true);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, appUser?.id]);

  async function handleJoin() {
    if (!appUser || !id) return navigate("/login");
    setBusy(true);
    try {
      const p = await joinChallenge(appUser.id, id);
      setParticipation(p);
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function handleLeave() {
    if (!appUser || !id) return;
    setBusy(true);
    try {
      await leaveChallenge(appUser.id, id);
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function handleLogToday() {
    if (!appUser || !id) return;
    setBusy(true);
    try {
      await logDailyProgress({ userId: appUser.id, challengeId: id, note });
      setNote("");
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function handleComment(e: FormEvent) {
    e.preventDefault();
    if (!appUser || !id || !commentText.trim()) return;
    await addComment({
      userId: appUser.id,
      userName: appUser.name,
      userPhotoURL: appUser.photoURL,
      challengeId: id,
      text: commentText.trim(),
    });
    setCommentText("");
    const cmts = await listComments(id);
    setComments(cmts);
  }

  async function handleDelete() {
    if (!id) return;
    if (!confirm("Бул challenge'ди чын эле өчүрөсүзбү?")) return;
    await deleteChallenge(id);
    navigate("/challenges");
  }

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: challenge?.title, url });
        return;
      } catch {
        /* user cancelled */
      }
    }
    await navigator.clipboard.writeText(url);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  }

  if (error) return <ErrorState onRetry={load} />;
  if (challenge === null) return <PageLoading />;

  const isAuthor = appUser?.id === challenge.authorId;
  const isJoined = participation?.status === "active";

  return (
    <div className="challenge-detail">
      <div className="challenge-detail-cover">
        {challenge.coverImage ? (
          <img src={challenge.coverImage} alt={challenge.title} />
        ) : (
          <div className="challenge-detail-cover-fallback">{categoryEmoji(challenge.category)}</div>
        )}
      </div>

      <div className="container challenge-detail-body">
        <span className="badge badge-orange">
          {categoryEmoji(challenge.category)} {CATEGORY_LABELS_KY[challenge.category] ?? challenge.category}
        </span>
        <h1 className="challenge-detail-title">{challenge.title}</h1>
        <p className="challenge-detail-author">👤 {challenge.authorName}</p>

        <div className="challenge-detail-meta card">
          <div>
            <strong>{challenge.participantsCount}</strong>
            <span>катышуучу</span>
          </div>
          <div>
            <strong>{challenge.duration}</strong>
            <span>күн</span>
          </div>
          <div>
            <strong>{challenge.status === "active" ? "Активдүү" : "Аяктаган"}</strong>
            <span>статус</span>
          </div>
        </div>

        <h2 className="section-title">Эрежелер</h2>
        <p className="challenge-detail-description">{challenge.description}</p>
        {challenge.dailyTask && (
          <p className="challenge-detail-daily">
            <strong>Күнүмдүк тапшырма:</strong> {challenge.dailyTask}
          </p>
        )}

        <div className="challenge-detail-actions">
          {isAuthor ? (
            <button className="btn btn-danger" onClick={handleDelete}>
              Challenge'ди өчүрүү
            </button>
          ) : isJoined ? (
            <button className="btn btn-outline" onClick={handleLeave} disabled={busy}>
              Чыгуу
            </button>
          ) : (
            <button className="btn btn-primary" onClick={handleJoin} disabled={busy}>
              {busy ? "Күтө туруңуз..." : "Кошулуу"}
            </button>
          )}
          <button className="btn btn-outline" onClick={handleShare}>
            {shareCopied ? "✅ Копияланды" : "🔗 Бөлүшүү"}
          </button>
        </div>

        {isJoined && participation && (
          <div className="card challenge-detail-progress">
            <div className="flex-between">
              <span>
                {participation.currentDay}-күн / {challenge.duration}
              </span>
              <StreakBadge streak={participation.streak} />
            </div>
            <ProgressBar percent={participation.progress} />
            {participation.status === "active" && (
              <>
                <textarea
                  className="textarea"
                  placeholder="Бүгүнкү жетишкендигиңиз (милдеттүү эмес)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <button className="btn btn-primary btn-block" onClick={handleLogToday} disabled={busy}>
                  ✅ Бүгүн аткардым
                </button>
              </>
            )}
          </div>
        )}

        <h2 className="section-title" style={{ marginTop: 28 }}>
          Катышуучулар
        </h2>
        {participants.length === 0 ? (
          <EmptyState icon="👥" title="Азырынча катышуучу жок" />
        ) : (
          <ol className="participant-list card">
            {participants.slice(0, 10).map((p, i) => (
              <li key={p.id} className="participant-row">
                <span className="leader-rank">{i + 1}</span>
                <span style={{ flex: 1 }}>{p.userId === appUser?.id ? "Сен" : p.userId.slice(0, 8)}</span>
                <span className="badge badge-navy">{p.progress}%</span>
              </li>
            ))}
          </ol>
        )}

        <h2 className="section-title" style={{ marginTop: 28 }}>
          Комментарийлер ({comments.length})
        </h2>
        {appUser ? (
          <form onSubmit={handleComment} className="comment-form">
            <input
              className="input"
              placeholder="Комментарий жазыңыз..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button className="btn btn-primary btn-sm" type="submit" disabled={!commentText.trim()}>
              Жиберүү
            </button>
          </form>
        ) : (
          <p className="challenge-detail-author">Комментарий калтыруу үчүн кириңиз.</p>
        )}
        {comments.length === 0 ? (
          <EmptyState icon="💬" title="Азырынча комментарий жок" />
        ) : (
          <div className="stack">
            {comments.map((c) => (
              <div key={c.id} className="card comment-card">
                <div className="flex-between">
                  <strong>{c.userName}</strong>
                  <span className="badge badge-navy">👍 {c.likes}</span>
                </div>
                <p>{c.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
