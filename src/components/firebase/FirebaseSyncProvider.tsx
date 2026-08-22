"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { Cloud, CloudOff, Loader2, LogIn, LogOut } from "lucide-react";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { fetchUserProgress, saveUserProgress } from "@/lib/firebase/progress";
import { getFirebaseAuthErrorMessage } from "@/lib/firebase/authErrors";
import {
  mergeProgressDocuments,
  type UserProgressDocument,
} from "@/lib/firebase/progressMerge";
import { useDeckStore } from "@/store/deckStore";

export type FirebaseSyncStatus =
  | "disabled"
  | "local"
  | "connecting"
  | "synced"
  | "syncing"
  | "error";

interface FirebaseSyncContextValue {
  status: FirebaseSyncStatus;
  errorMessage: string | null;
  user: User | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  authBusy: boolean;
}

const FirebaseSyncContext = createContext<FirebaseSyncContextValue>({
  status: "disabled",
  errorMessage: null,
  user: null,
  signInWithGoogle: async () => {},
  signOut: async () => {},
  authBusy: false,
});

const SYNC_DEBOUNCE_MS = 1000;
const googleProvider = new GoogleAuthProvider();

export function FirebaseSyncProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<FirebaseSyncStatus>("disabled");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const userRef = useRef<User | null>(null);
  const hydratingRef = useRef(false);
  const pushTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transferSnapshotRef = useRef<UserProgressDocument | null>(null);

  const hydrateFromRemote = useCallback(async (signedInUser: User) => {
    hydratingRef.current = true;
    setStatus("connecting");

    try {
      const local =
        transferSnapshotRef.current ??
        useDeckStore.getState().getProgressDocument();
      transferSnapshotRef.current = null;

      const remote = await fetchUserProgress(signedInUser.uid);

      if (!remote) {
        // First sign-in: upload all local progress to this account.
        const payload = { ...local, updatedAt: Date.now() };
        await saveUserProgress(signedInUser.uid, payload);
        useDeckStore.getState().applySyncedProgress(payload.cards, payload.settings);
        setStatus("synced");
        setErrorMessage(null);
        return;
      }

      const merged = mergeProgressDocuments(local, remote);
      useDeckStore.getState().applySyncedProgress(merged.cards, merged.settings);
      await saveUserProgress(signedInUser.uid, merged);

      setStatus("synced");
      setErrorMessage(null);
    } catch (error) {
      console.error("[sdflash] Sync failed", error);
      setStatus("error");
      setErrorMessage(getFirebaseAuthErrorMessage(error));
    } finally {
      hydratingRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      return;
    }

    setStatus("local");

    const auth = getFirebaseAuth();
    if (!auth) {
      setStatus("error");
      setErrorMessage("Firebase auth failed to initialize.");
      return;
    }

    async function pushToRemote() {
      const currentUser = userRef.current;
      if (!currentUser || hydratingRef.current) {
        return;
      }

      setStatus("syncing");

      try {
        const progress = useDeckStore.getState().getProgressDocument();
        await saveUserProgress(currentUser.uid, progress);
        setStatus("synced");
        setErrorMessage(null);
      } catch (error) {
        console.error("[sdflash] Push failed", error);
        setStatus("error");
        setErrorMessage(getFirebaseAuthErrorMessage(error));
      }
    }

    function schedulePush() {
      if (!userRef.current || hydratingRef.current) {
        return;
      }

      if (pushTimeoutRef.current) {
        clearTimeout(pushTimeoutRef.current);
      }

      pushTimeoutRef.current = setTimeout(() => {
        void pushToRemote();
      }, SYNC_DEBOUNCE_MS);
    }

    const unsubscribeAuth = onAuthStateChanged(auth, (nextUser) => {
      userRef.current = nextUser;
      setUser(nextUser);

      if (!nextUser) {
        setStatus("local");
        setErrorMessage(null);
        return;
      }

      const startSync = () => {
        void hydrateFromRemote(nextUser);
      };

      if (useDeckStore.persist.hasHydrated()) {
        startSync();
      } else {
        useDeckStore.persist.onFinishHydration(startSync);
      }
    });

    const unsubscribeStore = useDeckStore.subscribe((state, previousState) => {
      if (
        state.cards !== previousState.cards ||
        state.settings !== previousState.settings
      ) {
        schedulePush();
      }
    });

    return () => {
      unsubscribeAuth();
      unsubscribeStore();
      if (pushTimeoutRef.current) {
        clearTimeout(pushTimeoutRef.current);
      }
    };
  }, [hydrateFromRemote]);

  const signInWithGoogle = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setStatus("error");
      setErrorMessage("Firebase is not configured.");
      return;
    }

    setAuthBusy(true);
    setErrorMessage(null);

    try {
      // Snapshot local progress before auth so the transfer can't drop reviews.
      transferSnapshotRef.current = useDeckStore.getState().getProgressDocument();
      await signInWithPopup(auth, googleProvider);
      // onAuthStateChanged + hydrateFromRemote finishes the merge/upload.
    } catch (error) {
      transferSnapshotRef.current = null;
      setStatus(userRef.current ? "error" : "local");
      setErrorMessage(getFirebaseAuthErrorMessage(error));
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;

    setAuthBusy(true);
    try {
      await firebaseSignOut(auth);
      setStatus("local");
      setErrorMessage(null);
    } catch (error) {
      setStatus("error");
      setErrorMessage(getFirebaseAuthErrorMessage(error));
    } finally {
      setAuthBusy(false);
    }
  }, []);

  return (
    <FirebaseSyncContext.Provider
      value={{
        status,
        errorMessage,
        user,
        signInWithGoogle,
        signOut,
        authBusy,
      }}
    >
      {children}
    </FirebaseSyncContext.Provider>
  );
}

export function useFirebaseSync() {
  return useContext(FirebaseSyncContext);
}

export function FirebaseAuthControls() {
  const { status, errorMessage, user, signInWithGoogle, signOut, authBusy } =
    useFirebaseSync();

  if (status === "disabled") {
    return null;
  }

  if (!user) {
    return (
      <div className="flex flex-col items-end gap-1">
        <div className="flex items-center gap-2">
          <span
            title={errorMessage ?? "Progress is saved on this device only"}
            className={`hidden items-center gap-1.5 text-xs sm:inline-flex ${
              errorMessage ? "text-rose-400" : "text-zinc-500"
            }`}
          >
            <CloudOff className="h-3.5 w-3.5" />
            Local only
          </span>
          <button
            type="button"
            disabled={authBusy}
            onClick={() => void signInWithGoogle()}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-900 disabled:opacity-60"
          >
            {authBusy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogIn className="h-3.5 w-3.5" />
            )}
            Sign in
          </button>
        </div>
        {errorMessage && (
          <p className="max-w-xs text-right text-[11px] leading-snug text-rose-400">
            {errorMessage}
          </p>
        )}
      </div>
    );
  }

  const label =
    status === "connecting"
      ? "Connecting"
      : status === "syncing"
        ? "Saving"
        : status === "synced"
          ? "Synced"
          : status === "error"
            ? "Sync error"
            : "Signed in";

  const icon =
    status === "connecting" || status === "syncing" || authBusy ? (
      <Loader2 className="h-3.5 w-3.5 animate-spin" />
    ) : status === "error" ? (
      <CloudOff className="h-3.5 w-3.5" />
    ) : (
      <Cloud className="h-3.5 w-3.5" />
    );

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        <span
          title={errorMessage ?? user.email ?? "Signed in"}
          className={`hidden items-center gap-1.5 text-xs sm:inline-flex ${
            status === "error" ? "text-rose-400" : "text-zinc-500"
          }`}
        >
          {icon}
          {label}
        </span>
        <button
          type="button"
          disabled={authBusy}
          onClick={() => void signOut()}
          className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-900 disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
      {errorMessage && (
        <p className="max-w-xs text-right text-[11px] leading-snug text-rose-400">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

/** @deprecated Use FirebaseAuthControls */
export function FirebaseSyncStatus() {
  return <FirebaseAuthControls />;
}
