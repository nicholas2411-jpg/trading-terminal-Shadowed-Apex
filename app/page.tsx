import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-full flex-col justify-center px-6 py-16 sm:px-10 lg:px-16">
      <div className="mx-auto w-full max-w-xl">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--terminal-accent)]">
          Welcome
        </p>
        <h1 className="mt-2 font-mono text-3xl font-bold tracking-tight text-[var(--terminal-text)] sm:text-4xl">
          Trading Terminal
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[var(--terminal-muted)] sm:text-base">
          A Bloomberg-style market workspace for research and layout experiments.
          Open the heatmap or portfolio to explore mock prices and the curated symbol
          registry—no live trading.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <Link
            href="/signin"
            className="inline-flex items-center justify-center rounded border border-[var(--terminal-accent)] bg-[var(--terminal-bg)] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wide text-[var(--terminal-accent)] transition-colors hover:bg-[var(--terminal-surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--terminal-accent)]"
          >
            Sign in
          </Link>
          <Link
            href="/heatmap"
            className="inline-flex items-center justify-center rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface)] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wide text-[var(--terminal-muted)] transition-colors hover:border-[var(--terminal-accent)] hover:text-[var(--terminal-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--terminal-accent)]"
          >
            Heatmap
          </Link>
          <Link
            href="/portfolio"
            className="inline-flex items-center justify-center rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface)] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wide text-[var(--terminal-muted)] transition-colors hover:border-[var(--terminal-accent)] hover:text-[var(--terminal-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--terminal-accent)]"
          >
            Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
