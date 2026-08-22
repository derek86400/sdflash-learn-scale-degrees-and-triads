"use client";

import Link from "next/link";
import {
  FirebaseAuthControls,
  FirebaseSyncProvider,
} from "@/components/firebase/FirebaseSyncProvider";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <FirebaseSyncProvider>
      <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link href="/" className="font-semibold tracking-wide">
            SDFlash
          </Link>
          <div className="flex items-center gap-4 text-sm text-zinc-500">
            <FirebaseAuthControls />
            <span className="hidden sm:inline">Triads · Scale Degrees · SRS</span>
          </div>
        </div>
      </nav>
      <main>{children}</main>
    </FirebaseSyncProvider>
  );
}
