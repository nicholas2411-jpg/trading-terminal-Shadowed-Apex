"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/AuthContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function SignInPage() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    signIn(email);
    router.push("/portfolio");
  }

  return (
    <div className="flex min-h-full flex-col justify-center px-6 py-12 sm:px-10">
      <div className="mx-auto w-full max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>
              UI only—credentials are not sent or validated.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="signin-email"
                  className="block font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--terminal-muted)]"
                >
                  Email
                </label>
                <Input
                  id="signin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(ev) => setEmail(ev.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="signin-password"
                  className="block font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--terminal-muted)]"
                >
                  Password
                </label>
                <Input
                  id="signin-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(ev) => setPassword(ev.target.value)}
                />
              </div>
              <Button type="submit" variant="primary" className="w-full">
                Sign in
              </Button>
            </form>
            <p className="mt-6 text-center font-mono text-xs text-[var(--terminal-muted)]">
              <Link
                href="/"
                className="text-[var(--terminal-accent)] underline-offset-2 hover:underline"
              >
                ← Back to home
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
