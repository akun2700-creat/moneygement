"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { AuthShell, GoogleIcon } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const router = useRouter();
  const loginEmail = useStore((s) => s.loginEmail);
  const loginDemo = useStore((s) => s.loginDemo);
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    loginEmail(email || "demo@moneygement.app");
    router.push("/dashboard");
  }

  return (
    <AuthShell
      title="Masuk ke akunmu"
      subtitle="Lanjutkan mengelola keuanganmu."
      footer={
        <>
          Belum punya akun?{" "}
          <Link href="/signup" className="font-medium text-primary hover:underline">
            Daftar gratis
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="kamu@email.com"
            autoComplete="email"
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link href="/forgot" className="text-xs text-primary hover:underline">
              Lupa password?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
          />
        </div>
        <Button type="submit" className="w-full">
          Masuk
        </Button>
      </form>

      <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> atau{" "}
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button
        variant="outline"
        className="w-full gap-2"
        onClick={() => {
          loginEmail("kamu@gmail.com");
          router.push("/dashboard");
        }}
      >
        <GoogleIcon className="size-4" />
        Masuk dengan Google
      </Button>

      <Button
        variant="ghost"
        className="mt-2 w-full"
        onClick={() => {
          loginDemo();
          router.push("/dashboard");
        }}
      >
        Coba demo dengan data contoh
      </Button>
    </AuthShell>
  );
}
