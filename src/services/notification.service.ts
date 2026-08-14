import {
  collection,
  addDoc,
  doc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  limit as fsLimit,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";
import type { AppNotification, NotificationType } from "../types";

const notificationsCol = collection(db, "notifications");

export async function createNotification(params: {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  link?: string;
}) {
  await addDoc(notificationsCol, {
    ...params,
    read: false,
    createdAt: serverTimestamp(),
  });
}

export async function listNotifications(userId: string, max = 50): Promise<AppNotification[]> {
  const q = query(
    notificationsCol,
    where("userId", "==", userId),
    orderBy("createdAt", "desc"),
    fsLimit(max)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AppNotification, "id">) }));
}

export async function markNotificationRead(id: string) {
  await updateDoc(doc(db, "notifications", id), { read: true });
}

export async function markAllNotificationsRead(userId: string) {
  const q = query(notificationsCol, where("userId", "==", userId), where("read", "==", false));
  const snap = await getDocs(q);
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.update(d.ref, { read: true }));
  await batch.commit();
}
