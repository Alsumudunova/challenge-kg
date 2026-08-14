import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";
import type { Achievement, AppUser } from "../types";

const achievementsCol = collection(db, "achievements");

export async function listAchievements(): Promise<Achievement[]> {
  const snap = await getDocs(achievementsCol);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Achievement, "id">) }));
}

/**
 * Achievement unlock state is derived from the user's stats rather than a
 * writeable per-user collection, so there is nothing to keep in sync.
 * `requirement` on the achievements/{id} doc holds a machine-readable rule
 * such as "streak:7", "points:500" or "challenges:3".
 */
export function isAchievementUnlocked(achievement: Achievement, user: AppUser): boolean {
  const [kind, valueStr] = achievement.requirement.split(":");
  const value = Number(valueStr);
  if (Number.isNaN(value)) return false;
  switch (kind) {
    case "streak":
      return user.longestStreak >= value;
    case "points":
      return user.points >= value;
    case "challenges":
      return user.completedChallengesCount >= value;
    case "level":
      return user.level >= value;
    default:
      return false;
  }
}
