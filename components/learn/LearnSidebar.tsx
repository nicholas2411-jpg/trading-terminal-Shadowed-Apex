"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LEARN_TOPICS } from "@/lib/learn/topics";

const baseClass =
  "block rounded px-2 py-1.5 font-mono text-[11px] transition-colors";

export function LearnSidebar() {
  const pathname = usePathname();

  return (
    <nav
      className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface)] p-3"
      aria-label="Learn topics"
    >
      <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--terminal-muted)]">
        Topics
      </p>
      <ul className="flex flex-col gap-0.5">
        <li>
          <Link
            href="/learn"
            className={`${baseClass} ${
              pathname === "/learn"
                ? "bg-[var(--terminal-bg)] text-[var(--terminal-accent)]"
                : "text-[var(--terminal-muted)] hover:bg-[var(--terminal-bg)] hover:text-[var(--terminal-text)]"
            }`}
          >
            Overview
          </Link>
        </li>
        {LEARN_TOPICS.map((t) => {
          const href = `/learn/${t.slug}`;
          const active = pathname === href;
          return (
            <li key={t.slug}>
              <Link
                href={href}
                className={`${baseClass} ${
                  active
                    ? "bg-[var(--terminal-bg)] text-[var(--terminal-accent)]"
                    : "text-[var(--terminal-muted)] hover:bg-[var(--terminal-bg)] hover:text-[var(--terminal-text)]"
                }`}
              >
                {t.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
