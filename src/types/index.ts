// Firestore Timestamp is represented loosely so this file has no firebase import.
export type FirestoreTimestamp = { seconds: number; nanoseconds: number } | Date | null;

export type UserRole = "user" | "admin";

export interface AppUser {
  id: string;
  name: string;
  username: string;
  email: string;
  photoURL: string | null;
  bio: string;
  points: number; // XP
  level: number;
  streak: number;
  longestStreak: number;
  role: UserRole;
  referralCode: string;
  referredBy: string | null;
  followersCount: number;
  followingCount: number;
  completedChallengesCount: number;
  createdAt: FirestoreTimestamp;
}

export type ChallengeCategory =
  | "sport"
  | "study"
  | "money"
  | "mind"
  | "creative";

export type ChallengeVisibility = "public" | "private";
export type ChallengeStatus = "active" | "finished" | "draft";

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: ChallengeCategory;
  duration: number; // days
  dailyTask: string;
  coverImage: string | null;
  authorId: string;
  authorName: string;
  authorPhotoURL: string | null;
  participantsCount: number;
  visibility: ChallengeVisibility;
  status: ChallengeStatus;
  createdAt: FirestoreTimestamp;
}

export type ParticipationStatus = "active" | "completed" | "dropped";

export interface Participation {
  id: string;
  userId: string;
  challengeId: string;
  joinedAt: FirestoreTimestamp;
  currentDay: number;
  completedDays: number;
  streak: number;
  progress: number; // 0-100
  status: ParticipationStatus;
}

export interface ProgressEntry {
  id: string;
  userId: string;
  challengeId: string;
  day: number;
  completed: boolean;
  note: string;
  image: string | null;
  createdAt: FirestoreTimestamp;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userPhotoURL: string | null;
  challengeId: string;
  text: string;
  likes: number;
  createdAt: FirestoreTimestamp;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  requirement: string;
}

export type NotificationType =
  | "reminder"
  | "invite"
  | "achievement"
  | "social";

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: FirestoreTimestamp;
  link?: string;
}

export interface Report {
  id: string;
  targetType: "challenge" | "comment" | "user";
  targetId: string;
  reporterId: string;
  reason: string;
  status: "open" | "resolved";
  createdAt: FirestoreTimestamp;
}
