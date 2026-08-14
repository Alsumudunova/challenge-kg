import {
  collection,
  addDoc,
  doc,
  getDocs,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  increment,
  updateDoc,
} from "firebase/firestore";
import { db } from "./firebase";
import type { Comment } from "../types";

const commentsCol = collection(db, "comments");

export async function addComment(params: {
  userId: string;
  userName: string;
  userPhotoURL: string | null;
  challengeId: string;
  text: string;
}) {
  await addDoc(commentsCol, {
    ...params,
    likes: 0,
    createdAt: serverTimestamp(),
  });
}

export async function listComments(challengeId: string): Promise<Comment[]> {
  const q = query(
    commentsCol,
    where("challengeId", "==", challengeId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Comment, "id">) }));
}

export async function likeComment(commentId: string) {
  await updateDoc(doc(db, "comments", commentId), { likes: increment(1) });
}

export async function deleteComment(commentId: string) {
  await deleteDoc(doc(db, "comments", commentId));
}
