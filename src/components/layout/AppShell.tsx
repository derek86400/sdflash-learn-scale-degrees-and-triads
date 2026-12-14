"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Capacitor } from "@capacitor/core";
import { SplashScreen } from "@capacitor/splash-screen";
import { SDFlashLogo } from "@/components/brand/SDFlashLogo";

export function AppShell({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      void SplashScreen.hide();
    }
  }, []);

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
            Triads · 7ths · Modes · Ledger Lines
          </span>
        </div>
      </nav>
      <main>{children}</main>
    </>
  );
}
