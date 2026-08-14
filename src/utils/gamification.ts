// Central place for the streak/XP/level rules so Dashboard, Profile and
// Leaderboard all agree on the same numbers.

export const XP_PER_DAY = 10;
export const XP_STREAK_BONUS = 20; // awarded every 7-day streak milestone
export const XP_PER_LEVEL = 100;

export function levelForPoints(points: number): number {
  return Math.floor(points / XP_PER_LEVEL) + 1;
}

export function xpIntoCurrentLevel(points: number): number {
  return points % XP_PER_LEVEL;
}

export function xpProgressPercent(points: number): number {
  return Math.round((xpIntoCurrentLevel(points) / XP_PER_LEVEL) * 100);
}

/** XP awarded for completing a single day, including streak milestone bonus. */
export function xpForCompletedDay(newStreak: number): number {
  const milestoneBonus = newStreak > 0 && newStreak % 7 === 0 ? XP_STREAK_BONUS : 0;
  return XP_PER_DAY + milestoneBonus;
}

export function categoryEmoji(category: string): string {
  switch (category) {
    case "sport":
      return "🏃";
    case "study":
      return "📚";
    case "money":
      return "💰";
    case "mind":
      return "🧠";
    case "creative":
      return "🎨";
    default:
      return "⭐";
  }
}

export const CATEGORY_LABELS_KY: Record<string, string> = {
  sport: "Спорт",
  study: "Билим",
  money: "Каржы",
  mind: "Аң-сезим",
  creative: "Чыгармачылык",
};
