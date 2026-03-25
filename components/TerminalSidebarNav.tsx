"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const linkClass =
  "rounded px-2 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide transition-colors";

export function TerminalSidebarNav() {
  const pathname = usePathname();

  function itemClass(href: string) {
    const on = pathname === href || (href !== "/" && pathname.startsWith(href));
    return `${linkClass} ${
      on
        ? "bg-[var(--terminal-bg)] text-[var(--terminal-accent)]"
        : "text-[var(--terminal-muted)] hover:bg-[var(--terminal-bg)] hover:text-[var(--terminal-text)]"
    }`;
  }

  return (
    <nav
      className="mb-4 flex flex-col gap-0.5 border-b border-[var(--terminal-border)] pb-3"
      aria-label="Main"
    >
      <Link href="/" className={itemClass("/")}>
        Home
      </Link>
      <Link href="/markets" className={itemClass("/markets")}>
        Markets
      </Link>
      <Link href="/learn" className={itemClass("/learn")}>
        Learn
      </Link>
      <Link href="/portfolio" className={itemClass("/portfolio")}>
        Portfolio
      </Link>
      <Link href="/heatmap" className={itemClass("/heatmap")}>
        Heatmap
      </Link>
      <Link href="/screener" className={itemClass("/screener")}>
        Screener
      </Link>
      <Link href="/settings" className={itemClass("/settings")}>
        Settings
      </Link>
    </nav>
  );
}
