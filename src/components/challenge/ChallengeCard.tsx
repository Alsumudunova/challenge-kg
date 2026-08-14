import { Link } from "react-router-dom";
import type { Challenge } from "../../types";
import { categoryEmoji, CATEGORY_LABELS_KY } from "../../utils/gamification";
import "./ChallengeCard.css";

export default function ChallengeCard({ challenge }: { challenge: Challenge }) {
  return (
    <Link to={`/challenges/${challenge.id}`} className="challenge-card card">
      <div className="challenge-card-cover">
        {challenge.coverImage ? (
          <img src={challenge.coverImage} alt={challenge.title} />
        ) : (
          <div className="challenge-card-cover-fallback">{categoryEmoji(challenge.category)}</div>
        )}
        <span className="badge badge-orange challenge-card-category">
          {categoryEmoji(challenge.category)} {CATEGORY_LABELS_KY[challenge.category] ?? challenge.category}
        </span>
      </div>
      <div className="challenge-card-body">
        <h3 className="challenge-card-title">{challenge.title}</h3>
        <p className="challenge-card-author">👤 {challenge.authorName}</p>
        <div className="flex-between challenge-card-meta">
          <span>👥 {challenge.participantsCount}</span>
          <span>📅 {challenge.duration} күн</span>
        </div>
        <button className="btn btn-primary btn-block btn-sm">Кошулуу</button>
      </div>
    </Link>
  );
}
