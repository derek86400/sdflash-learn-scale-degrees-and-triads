"use client";

import Link from "next/link";
import { SDFlashLogo } from "@/components/brand/SDFlashLogo";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md outline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-400"
          >
            <SDFlashLogo size="sm" withWordmark />
          </Link>
          <span className="hidden text-sm text-zinc-500 sm:inline">
            Triads · Scale Degrees
          </span>
        </div>
      </nav>
      <main>{children}</main>
    </>
  );
}
