"use client";

import Link from "next/link";
import { SDFlashLogo } from "@/components/brand/SDFlashLogo";
import {
  FirebaseAuthControls,
  FirebaseSyncProvider,
} from "@/components/firebase/FirebaseSyncProvider";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <FirebaseSyncProvider>
      <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md outline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-400"
          >
            <SDFlashLogo size="sm" withWordmark />
          </Link>
          <div className="flex items-center gap-4 text-sm text-zinc-500">
            <FirebaseAuthControls />
            <span className="hidden sm:inline">Triads · Scale Degrees</span>
          </div>
        </div>
      </nav>
      <main>{children}</main>
    </FirebaseSyncProvider>
  );
}
