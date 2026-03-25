"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/lib/auth/AuthContext";

export function AuthGuard({ children }: { children: ReactNode }) {
  const { user, isReady } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isReady) return;
    if (user === null) {
      router.push("/signin");
    }
  }, [isReady, user, router]);

  if (!isReady || user === null) {
    return null;
  }

  return <>{children}</>;
}
