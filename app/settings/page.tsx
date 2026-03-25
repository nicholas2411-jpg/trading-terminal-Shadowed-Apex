"use client";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { DataMode } from "@/lib/settings/useSettings";
import { useSettings } from "@/lib/settings/useSettings";

function SettingsContent() {
  const { dataMode, setDataMode, isReady } = useSettings();

  function selectMode(mode: DataMode) {
    setDataMode(mode);
  }

  return (
    <div className="p-6">
      <h1 className="font-mono text-lg font-semibold tracking-tight text-[var(--terminal-text)]">
        Settings
      </h1>
      <p className="mt-1 max-w-xl text-sm text-[var(--terminal-muted)]">
        Terminal preferences (stored in this browser only).
      </p>

      <div className="mt-8 max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Data mode</CardTitle>
            <CardDescription>
              Toggle is saved to localStorage; quote and chart fetchers are not
              switched yet (UI only).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Button
                type="button"
                variant={dataMode === "mock" ? "primary" : "secondary"}
                disabled={!isReady}
                onClick={() => selectMode("mock")}
                className="sm:flex-1"
              >
                Mock prices
              </Button>
              <Button
                type="button"
                variant={dataMode === "real" ? "primary" : "secondary"}
                disabled={!isReady}
                onClick={() => selectMode("real")}
                className="sm:flex-1"
              >
                Real data (delayed)
              </Button>
            </div>
            <p className="font-mono text-[10px] text-[var(--terminal-muted)]">
              Current:{" "}
              <span className="text-[var(--terminal-text)]">
                {!isReady ? "…" : dataMode === "mock" ? "Mock prices" : "Real data (delayed)"}
              </span>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <AuthGuard>
      <SettingsContent />
    </AuthGuard>
  );
}
