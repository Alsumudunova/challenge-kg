import {
  collection,
  doc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit as fsLimit,
} from "firebase/firestore";
import { db } from "./firebase";
import type { AppUser, Challenge, Report } from "../types";

const usersCol = collection(db, "users");
const challengesCol = collection(db, "challenges");
const reportsCol = collection(db, "reports");

export async function listAllUsers(max = 200): Promise<AppUser[]> {
  const q = query(usersCol, orderBy("createdAt", "desc"), fsLimit(max));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AppUser, "id">) }));
}

export async function setUserRole(uid: string, role: "user" | "admin") {
  await updateDoc(doc(db, "users", uid), { role });
}

export async function listAllChallenges(max = 200): Promise<Challenge[]> {
  const q = query(challengesCol, orderBy("createdAt", "desc"), fsLimit(max));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Challenge, "id">) }));
}

export async function adminDeleteChallenge(id: string) {
  await deleteDoc(doc(db, "challenges", id));
}

export async function listReports(): Promise<Report[]> {
  const q = query(reportsCol, orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Report, "id">) }));
}

export async function resolveReport(id: string) {
  await updateDoc(doc(db, "reports", id), { status: "resolved" });
}

export interface PlatformStats {
  usersCount: number;
  challengesCount: number;
  activeParticipationsCount: number;
}

export async function getPlatformStats(): Promise<PlatformStats> {
  const participationsCol = collection(db, "participations");
  const [usersSnap, challengesSnap, participationsSnap] = await Promise.all([
    getDocs(usersCol),
    getDocs(challengesCol),
    getDocs(participationsCol),
  ]);
  return {
    usersCount: usersSnap.size,
    challengesCount: challengesSnap.size,
    activeParticipationsCount: participationsSnap.docs.filter(
      (d) => d.data().status === "active"
    ).length,
  };
}
