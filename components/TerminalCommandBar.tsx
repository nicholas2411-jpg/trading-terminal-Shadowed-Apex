"use client";

import { useRouter } from "next/navigation";
import { useGlobalSearch } from "@/components/global-search/GlobalSearchProvider";
import { useAuth } from "@/lib/auth/AuthContext";

export function TerminalCommandBar() {
  const router = useRouter();
  const { openSearch } = useGlobalSearch();
  const { user, signOut } = useAuth();

  return (
    <header className="flex h-11 shrink-0 items-center gap-2 border-b border-[var(--terminal-border)] bg-[var(--terminal-surface)] px-3 font-mono text-xs tracking-wide text-[var(--terminal-muted)]">
      <span className="text-[var(--terminal-accent)]">●</span>
      <span className="text-[var(--terminal-text)]">CMD</span>
      <span className="text-[var(--terminal-border)]">|</span>
      <span className="min-w-0 flex-1 truncate">
        Command bar — layouts, alerts (placeholder)
      </span>
      {user ? (
        <button
          type="button"
          onClick={() => {
            signOut();
            router.push("/");
          }}
          className="shrink-0 rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--terminal-muted)] transition-colors hover:border-[var(--terminal-accent)] hover:text-[var(--terminal-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--terminal-accent)]"
        >
          Sign out
        </button>
      ) : null}
      <button
        type="button"
        onClick={openSearch}
        className="shrink-0 rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] p-1.5 text-[var(--terminal-muted)] transition-colors hover:border-[var(--terminal-accent)] hover:text-[var(--terminal-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--terminal-accent)]"
        aria-label="Open search (⌘K)"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </button>
    </header>
  );
}
