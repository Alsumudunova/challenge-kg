export function StreakBadge({ streak }: { streak: number }) {
  return (
    <span className="badge badge-orange" title="Streak">
      🔥 {streak}
    </span>
  );
}

export function XPBadge({ points }: { points: number }) {
  return (
    <span className="badge badge-navy" title="XP">
      ⭐ {points} XP
    </span>
  );
}

export function LevelBadge({ level }: { level: number }) {
  return (
    <span className="badge badge-orange" title="Level">
      👑 {level}-деңгээл
    </span>
  );
}

export function ProgressBar({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="progress-track" role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100}>
      <div className="progress-fill" style={{ width: `${clamped}%` }} />
    </div>
  );
}
