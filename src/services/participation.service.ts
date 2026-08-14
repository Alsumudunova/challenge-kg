import {
  collection,
  doc,
  setDoc,
  getDocs,
  getDoc,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import type { Participation } from "../types";
import { bumpParticipantsCount } from "./challenge.service";

const participationsCol = collection(db, "participations");

function participationId(userId: string, challengeId: string) {
  return `${userId}_${challengeId}`;
}

export async function getParticipation(
  userId: string,
  challengeId: string
): Promise<Participation | null> {
  const snap = await getDoc(doc(db, "participations", participationId(userId, challengeId)));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<Participation, "id">) };
}

export async function joinChallenge(userId: string, challengeId: string): Promise<Participation> {
  const id = participationId(userId, challengeId);
  const ref = doc(db, "participations", id);
  const existing = await getDoc(ref);
  if (existing.exists()) {
    return { id: existing.id, ...(existing.data() as Omit<Participation, "id">) };
  }
  const data = {
    userId,
    challengeId,
    joinedAt: serverTimestamp(),
    currentDay: 1,
    completedDays: 0,
    streak: 0,
    progress: 0,
    status: "active" as const,
  };
  await setDoc(ref, data);
  await bumpParticipantsCount(challengeId, 1);
  return { id, ...data, joinedAt: null };
}

export async function leaveChallenge(userId: string, challengeId: string) {
  const id = participationId(userId, challengeId);
  await updateDoc(doc(db, "participations", id), { status: "dropped" });
  await bumpParticipantsCount(challengeId, -1);
}

export async function listUserParticipations(userId: string): Promise<Participation[]> {
  const q = query(participationsCol, where("userId", "==", userId), orderBy("joinedAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Participation, "id">) }));
}

export async function listChallengeParticipations(challengeId: string): Promise<Participation[]> {
  const q = query(
    participationsCol,
    where("challengeId", "==", challengeId),
    orderBy("progress", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Participation, "id">) }));
}

export async function updateParticipationProgress(
  userId: string,
  challengeId: string,
  data: Partial<Pick<Participation, "currentDay" | "completedDays" | "streak" | "progress" | "status">>
) {
  const id = participationId(userId, challengeId);
  await updateDoc(doc(db, "participations", id), data);
}
