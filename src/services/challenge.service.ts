import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit as fsLimit,
  serverTimestamp,
  increment,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase";
import type { Challenge, ChallengeCategory } from "../types";

const challengesCol = collection(db, "challenges");

export interface NewChallengeInput {
  title: string;
  description: string;
  category: ChallengeCategory;
  duration: number;
  dailyTask: string;
  visibility: "public" | "private";
  coverImage: string | null;
  authorId: string;
  authorName: string;
  authorPhotoURL: string | null;
}

export async function createChallenge(input: NewChallengeInput): Promise<string> {
  const docRef = await addDoc(challengesCol, {
    ...input,
    participantsCount: 0,
    status: "active",
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function uploadChallengeCover(authorId: string, file: File): Promise<string> {
  const path = `challenge-covers/${authorId}/${Date.now()}-${file.name}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function getChallengeById(id: string): Promise<Challenge | null> {
  const snap = await getDoc(doc(db, "challenges", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<Challenge, "id">) };
}

export async function listChallenges(options?: {
  category?: ChallengeCategory;
  sortBy?: "popular" | "new";
  max?: number;
}): Promise<Challenge[]> {
  const clauses = [where("visibility", "==", "public")];
  if (options?.category) clauses.push(where("category", "==", options.category));
  const sortField = options?.sortBy === "popular" ? "participantsCount" : "createdAt";
  const q = query(
    challengesCol,
    ...clauses,
    orderBy(sortField, "desc"),
    fsLimit(options?.max ?? 50)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Challenge, "id">) }));
}

export async function listChallengesByAuthor(authorId: string): Promise<Challenge[]> {
  const q = query(challengesCol, where("authorId", "==", authorId), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Challenge, "id">) }));
}

export async function updateChallenge(id: string, data: Partial<Challenge>) {
  await updateDoc(doc(db, "challenges", id), data);
}

export async function deleteChallenge(id: string) {
  await deleteDoc(doc(db, "challenges", id));
}

export async function bumpParticipantsCount(challengeId: string, delta: 1 | -1) {
  await updateDoc(doc(db, "challenges", challengeId), {
    participantsCount: increment(delta),
  });
}
