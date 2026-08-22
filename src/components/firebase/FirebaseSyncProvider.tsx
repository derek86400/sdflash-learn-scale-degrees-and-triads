"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signInAnonymously,
  type User,
} from "firebase/auth";
import { Cloud, CloudOff, Loader2 } from "lucide-react";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { fetchUserProgress, saveUserProgress } from "@/lib/firebase/progress";
import { mergeProgressDocuments } from "@/lib/firebase/progressMerge";
import { useDeckStore } from "@/store/deckStore";

export type FirebaseSyncStatus =
  | "disabled"
  | "connecting"
  | "synced"
  | "syncing"
  | "error";

interface FirebaseSyncContextValue {
  status: FirebaseSyncStatus;
  errorMessage: string | null;
}

const FirebaseSyncContext = createContext<FirebaseSyncContextValue>({
  status: "disabled",
  errorMessage: null,
});

const SYNC_DEBOUNCE_MS = 1000;

export function FirebaseSyncProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<FirebaseSyncStatus>(
    isFirebaseConfigured() ? "connecting" : "disabled"
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const userRef = useRef<User | null>(null);
  const hydratingRef = useRef(false);
  const pushTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setStatus("error");
      setErrorMessage("Firebase auth failed to initialize.");
      return;
    }

    async function hydrateFromRemote(user: User) {
      hydratingRef.current = true;
      setStatus("connecting");

      try {
        const local = useDeckStore.getState().getProgressDocument();
        const remote = await fetchUserProgress(user.uid);

        if (!remote) {
          await saveUserProgress(user.uid, local);
          setStatus("synced");
          setErrorMessage(null);
          return;
        }

        const { winner, document } = mergeProgressDocuments(local, remote);

        if (winner === "remote") {
          useDeckStore.getState().applySyncedProgress(
            document.cards,
            document.settings
          );
        } else if (winner === "local") {
          await saveUserProgress(user.uid, local);
        }

        setStatus("synced");
        setErrorMessage(null);
      } catch (error) {
        setStatus("error");
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to sync with Firebase."
        );
      } finally {
        hydratingRef.current = false;
      }
    }

    async function pushToRemote() {
      const user = userRef.current;
      if (!user || hydratingRef.current) {
        return;
      }

      setStatus("syncing");

      try {
        const progress = useDeckStore.getState().getProgressDocument();
        await saveUserProgress(user.uid, progress);
        setStatus("synced");
        setErrorMessage(null);
      } catch (error) {
        setStatus("error");
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to save progress."
        );
      }
    }

    function schedulePush() {
      if (hydratingRef.current) {
        return;
      }

      if (pushTimeoutRef.current) {
        clearTimeout(pushTimeoutRef.current);
      }

      pushTimeoutRef.current = setTimeout(() => {
        void pushToRemote();
      }, SYNC_DEBOUNCE_MS);
    }

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      userRef.current = user;

      if (!user) {
        void signInAnonymously(auth).catch((error) => {
          setStatus("error");
          setErrorMessage(
            error instanceof Error ? error.message : "Anonymous sign-in failed."
          );
        });
        return;
      }

      const startSync = () => {
        void hydrateFromRemote(user);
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
  }, []);

  return (
    <FirebaseSyncContext.Provider value={{ status, errorMessage }}>
      {children}
    </FirebaseSyncContext.Provider>
  );
}

export function FirebaseSyncStatus() {
  const { status, errorMessage } = useContext(FirebaseSyncContext);

  if (status === "disabled") {
    return null;
  }

  const label =
    status === "connecting"
      ? "Connecting"
      : status === "syncing"
        ? "Saving"
        : status === "synced"
          ? "Cloud sync"
          : "Sync error";

  const icon =
    status === "connecting" || status === "syncing" ? (
      <Loader2 className="h-3.5 w-3.5 animate-spin" />
    ) : status === "synced" ? (
      <Cloud className="h-3.5 w-3.5" />
    ) : (
      <CloudOff className="h-3.5 w-3.5" />
    );

  return (
    <span
      title={errorMessage ?? label}
      className={`inline-flex items-center gap-1.5 text-xs ${
        status === "error" ? "text-rose-400" : "text-zinc-500"
      }`}
    >
      {icon}
      {label}
    </span>
  );
}
