"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPage() {
  const [email, setEmail] = React.useState("");
  const [sent, setSent] = React.useState(false);

  return (
    <AuthShell
      title="Reset password"
      subtitle={
        sent
          ? undefined
          : "Masukkan emailmu dan kami kirimkan tautan reset password."
      }
      footer={
        <Link href="/login" className="font-medium text-primary hover:underline">
          Kembali ke halaman masuk
        </Link>
      }
    >
      {sent ? (
        <div className="flex flex-col items-center text-center">
          <CheckCircle2 className="size-10 text-primary" />
          <p className="mt-3 text-sm text-muted-foreground">
            Jika <span className="font-medium text-foreground">{email}</span>{" "}
            terdaftar, kami sudah mengirim tautan reset password ke kotak
            masukmu.
          </p>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="kamu@email.com"
            />
          </div>
          <Button type="submit" className="w-full">
            Kirim tautan reset
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
