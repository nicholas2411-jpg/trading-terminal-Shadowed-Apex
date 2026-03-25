import { TerminalCommandBar } from "@/components/TerminalCommandBar";
import { TerminalSidebarNav } from "@/components/TerminalSidebarNav";
import { WatchlistPanel } from "@/components/WatchlistPanel";

type TerminalShellProps = {
  children: React.ReactNode;
};

export function TerminalShell({ children }: TerminalShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--terminal-bg)] text-[var(--terminal-text)]">
      <TerminalCommandBar />
      <div className="flex min-h-0 flex-1">
        <aside className="flex w-56 shrink-0 flex-col border-r border-[var(--terminal-border)] bg-[var(--terminal-surface)] p-3">
          <TerminalSidebarNav />
          <WatchlistPanel />
        </aside>
        <main className="min-w-0 flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
