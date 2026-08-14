import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { auth, googleProvider } from "./firebase";
import { createUserDocument, getUserById } from "./user.service";

export interface RegisterInput {
  name: string;
  username: string;
  email: string;
  password: string;
}

export async function registerWithEmail({ name, username, email, password }: RegisterInput) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: name });
  await createUserDocument(credential.user.uid, {
    name,
    username,
    email,
    photoURL: null,
  });
  return credential.user;
}

export async function loginWithEmail(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export async function loginWithGoogle() {
  const credential = await signInWithPopup(auth, googleProvider);
  const user = credential.user;
  // Ensure a users/{uid} document exists for first-time Google sign-ins.
  const existing = await getUserById(user.uid);
  if (!existing) {
    await createUserDocument(user.uid, {
      name: user.displayName ?? "Колдонуучу",
      username: (user.email ?? user.uid).split("@")[0],
      email: user.email ?? "",
      photoURL: user.photoURL,
    });
  }
  return user;
}

export async function logout() {
  await signOut(auth);
}

export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email);
}

export type { FirebaseUser };
