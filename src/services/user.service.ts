import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  orderBy,
  limit as fsLimit,
  getDocs,
  serverTimestamp,
  increment,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase";
import type { AppUser } from "../types";

const usersCol = collection(db, "users");

function generateReferralCode(uid: string) {
  return uid.slice(0, 8);
}

export interface NewUserInput {
  name: string;
  username: string;
  email: string;
  photoURL: string | null;
}

export async function createUserDocument(uid: string, input: NewUserInput) {
  const userRef = doc(db, "users", uid);
  await setDoc(userRef, {
    name: input.name,
    username: input.username,
    email: input.email,
    photoURL: input.photoURL,
    bio: "",
    points: 0,
    level: 1,
    streak: 0,
    longestStreak: 0,
    role: "user",
    referralCode: generateReferralCode(uid),
    referredBy: null,
    followersCount: 0,
    followingCount: 0,
    completedChallengesCount: 0,
    createdAt: serverTimestamp(),
  });
}

export async function getUserById(uid: string): Promise<AppUser | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<AppUser, "id">) };
}

export async function updateUserProfile(
  uid: string,
  data: Partial<Pick<AppUser, "name" | "username" | "bio" | "photoURL">>
) {
  await updateDoc(doc(db, "users", uid), data);
}

export async function uploadAvatar(uid: string, file: File): Promise<string> {
  const path = `avatars/${uid}/${Date.now()}-${file.name}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function applyGamificationDelta(
  uid: string,
  delta: { points: number; streak: number; longestStreak?: number }
) {
  const userRef = doc(db, "users", uid);
  const snap = await getDoc(userRef);
  if (!snap.exists()) return;
  const current = snap.data() as AppUser;
  const newPoints = current.points + delta.points;
  await updateDoc(userRef, {
    points: newPoints,
    streak: delta.streak,
    longestStreak: Math.max(current.longestStreak ?? 0, delta.longestStreak ?? delta.streak),
    level: Math.floor(newPoints / 100) + 1,
  });
}

export async function incrementCompletedChallenges(uid: string) {
  await updateDoc(doc(db, "users", uid), {
    completedChallengesCount: increment(1),
  });
}

export async function getGlobalLeaderboard(topN = 50): Promise<AppUser[]> {
  const q = query(usersCol, orderBy("points", "desc"), fsLimit(topN));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AppUser, "id">) }));
}
