import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase";
import type { ProgressEntry } from "../types";
import {
  getParticipation,
  updateParticipationProgress,
} from "./participation.service";
import { getChallengeById } from "./challenge.service";
import { applyGamificationDelta, incrementCompletedChallenges, getUserById } from "./user.service";
import { xpForCompletedDay } from "../utils/gamification";
import { createNotification } from "./notification.service";

const progressCol = collection(db, "progress");

export async function uploadProgressImage(userId: string, file: File): Promise<string> {
  const path = `progress/${userId}/${Date.now()}-${file.name}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function listProgressForParticipation(
  userId: string,
  challengeId: string
): Promise<ProgressEntry[]> {
  const q = query(
    progressCol,
    where("userId", "==", userId),
    where("challengeId", "==", challengeId),
    orderBy("day", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProgressEntry, "id">) }));
}

/**
 * Logs today's progress for a challenge: writes the progress entry, advances
 * the participation (day/streak/progress%), and awards XP + streak to the user.
 * This is the single place streak/XP math happens so every screen agrees.
 */
export async function logDailyProgress(params: {
  userId: string;
  challengeId: string;
  note: string;
  image?: string | null;
}): Promise<{ streak: number; xpEarned: number; challengeCompleted: boolean }> {
  const { userId, challengeId, note, image = null } = params;

  const [participation, challenge] = await Promise.all([
    getParticipation(userId, challengeId),
    getChallengeById(challengeId),
  ]);
  if (!participation) throw new Error("Participation not found");
  if (!challenge) throw new Error("Challenge not found");

  const day = participation.currentDay;

  await addDoc(progressCol, {
    userId,
    challengeId,
    day,
    completed: true,
    note,
    image,
    createdAt: serverTimestamp(),
  });

  const newCompletedDays = participation.completedDays + 1;
  const newStreak = participation.streak + 1;
  const newCurrentDay = Math.min(day + 1, challenge.duration);
  const newProgressPct = Math.round((newCompletedDays / challenge.duration) * 100);
  const challengeCompleted = newCompletedDays >= challenge.duration;

  await updateParticipationProgress(userId, challengeId, {
    completedDays: newCompletedDays,
    streak: newStreak,
    currentDay: newCurrentDay,
    progress: newProgressPct,
    status: challengeCompleted ? "completed" : "active",
  });

  const xpEarned = xpForCompletedDay(newStreak);
  const user = await getUserById(userId);
  await applyGamificationDelta(userId, {
    points: xpEarned,
    streak: newStreak,
    longestStreak: Math.max(user?.longestStreak ?? 0, newStreak),
  });

  if (challengeCompleted) {
    await incrementCompletedChallenges(userId);
    await createNotification({
      userId,
      title: "Challenge аякталды! 🏆",
      message: `"${challenge.title}" challenge'ин ийгиликтүү аяктадың!`,
      type: "achievement",
    });
  } else if (newStreak > 0 && newStreak % 7 === 0) {
    await createNotification({
      userId,
      title: "Streak рекорд! 🔥",
      message: `${newStreak} күндүк streak! Улантып жатасың, семи!`,
      type: "achievement",
    });
  }

  return { streak: newStreak, xpEarned, challengeCompleted };
}

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  const seconds = (value as { seconds?: number }).seconds;
  return typeof seconds === "number" ? new Date(seconds * 1000) : null;
}

function daysBetween(a: Date, b: Date): number {
  const ms = Math.abs(a.setHours(0, 0, 0, 0) - b.setHours(0, 0, 0, 0));
  return Math.round(ms / 86_400_000);
}

/**
 * A missed day should break a streak, but nothing runs on a schedule to notice.
 * Call this whenever a participation is displayed: if more than one day passed
 * since the last logged progress, the streak resets to 0. A production build
 * should mirror this in a daily Cloud Function so streaks break even for users
 * who don't open the app.
 */
export async function reconcileStreakBreak(userId: string, challengeId: string): Promise<number> {
  const entries = await listProgressForParticipation(userId, challengeId);
  if (entries.length === 0) return 0;
  const last = entries[entries.length - 1];
  const lastDate = toDate(last.createdAt);
  if (!lastDate) return 0;
  const gap = daysBetween(new Date(), new Date(lastDate));
  if (gap > 1) {
    await updateParticipationProgress(userId, challengeId, { streak: 0 });
    return 0;
  }
  const participation = await getParticipation(userId, challengeId);
  return participation?.streak ?? 0;
}
