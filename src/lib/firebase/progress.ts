"use client";

import { doc, getDoc, setDoc } from "firebase/firestore";
import type { UserProgressDocument } from "./progressMerge";
import { getFirebaseFirestore } from "./client";

const PROGRESS_DOC_PATH = ["data", "progress"] as const;

function progressDocRef(uid: string) {
  const db = getFirebaseFirestore();
  if (!db) {
    throw new Error("Firestore is not configured");
  }

  return doc(db, "users", uid, PROGRESS_DOC_PATH[0], PROGRESS_DOC_PATH[1]);
}

export async function fetchUserProgress(uid: string): Promise<UserProgressDocument | null> {
  const snapshot = await getDoc(progressDocRef(uid));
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
  await setDoc(progressDocRef(uid), progress, { merge: true });
}
