"use client";

import { doc, getDoc, setDoc } from "firebase/firestore";
import type { UserProgressDocument } from "./progressMerge";
import { getFirebaseFirestore } from "./client";

function userProgressRef(uid: string) {
  const db = getFirebaseFirestore();
  if (!db) {
    throw new Error("Firestore is not configured");
  }

  // One document per user: users/{uid}
  return doc(db, "users", uid);
}

/** Firestore rejects `undefined` values — strip them before write. */
function toFirestorePayload(progress: UserProgressDocument): UserProgressDocument {
  return JSON.parse(JSON.stringify(progress)) as UserProgressDocument;
}

export async function fetchUserProgress(uid: string): Promise<UserProgressDocument | null> {
  const snapshot = await getDoc(userProgressRef(uid));
  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data() as UserProgressDocument;
  if (!data.cards || !data.settings) {
    return null;
  }

  return data;
}

export async function saveUserProgress(
  uid: string,
  progress: UserProgressDocument
): Promise<void> {
  const payload = toFirestorePayload(progress);
  console.info("[sdflash] Writing progress to Firestore", {
    path: `users/${uid}`,
    cardCount: Object.keys(payload.cards).length,
    updatedAt: payload.updatedAt,
  });
  await setDoc(userProgressRef(uid), payload, { merge: true });
  console.info("[sdflash] Firestore write succeeded", `users/${uid}`);
}
