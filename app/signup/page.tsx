"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { AuthShell, GoogleIcon } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignupPage() {
  const router = useRouter();
  const signup = useStore((s) => s.signup);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Masukkan namamu.");
    if (!email.trim()) return setError("Masukkan email yang valid.");
    if (password.length < 6) return setError("Password minimal 6 karakter.");
    signup(name.trim(), email.trim());
    router.push("/onboarding");
  }

  return (
    <AuthShell
      title="Buat akun gratis"
      subtitle="Mulai lacak keuanganmu dalam hitungan menit."
      footer={
        <>
          Sudah punya akun?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Masuk
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">Nama</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama lengkap"
            autoComplete="name"
          />
        </div>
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
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimal 6 karakter"
            autoComplete="new-password"
          />
        </div>
        {error && (
          <p className="form-error">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full">
          Daftar gratis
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
          signup("Pengguna Google", "kamu@gmail.com");
          router.push("/onboarding");
        }}
      >
        <GoogleIcon className="size-4" />
        Daftar dengan Google
      </Button>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        Dengan mendaftar, kamu menyetujui Syarat & Kebijakan Privasi kami.
      </p>
    </AuthShell>
  );
}
