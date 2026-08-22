import { FirebaseError } from "firebase/app";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  "auth/operation-not-allowed":
    "That sign-in method is disabled. Enable Google in Firebase Console → Authentication → Sign-in method.",
  "auth/admin-restricted-operation":
    "That sign-in method is disabled. Enable Google in Firebase Console → Authentication → Sign-in method.",
  "auth/popup-closed-by-user": "Sign-in popup was closed before completing.",
  "auth/popup-blocked":
    "Sign-in popup was blocked. Allow popups for this site and try again.",
  "auth/cancelled-popup-request": "Sign-in was cancelled. Try again.",
  "auth/unauthorized-domain":
    "This domain is not authorized. Add localhost (and your production domain) under Authentication → Settings → Authorized domains.",
  "auth/invalid-api-key":
    "Invalid Firebase API key. Check NEXT_PUBLIC_FIREBASE_API_KEY in .env.local.",
  "auth/api-key-not-valid.-please-pass-a-valid-api-key.":
    "Invalid Firebase API key. Check NEXT_PUBLIC_FIREBASE_API_KEY in .env.local.",
};

const FIRESTORE_PERMISSION_HINT =
  "Firestore blocked the write. Paste firebase/firestore.rules into Firestore → Rules and Publish. Data is stored at users/{yourUid}.";

export function getFirebaseAuthErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    if (
      error.code === "permission-denied" ||
      error.message.toLowerCase().includes("permission")
    ) {
      return FIRESTORE_PERMISSION_HINT;
    }
    return AUTH_ERROR_MESSAGES[error.code] ?? `${error.code}: ${error.message}`;
  }

  if (error instanceof Error) {
    if (error.message.toLowerCase().includes("permission")) {
      return FIRESTORE_PERMISSION_HINT;
    }
    return error.message;
  }

  return "Firebase authentication failed.";
}
