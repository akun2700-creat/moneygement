"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/hooks";
import { AppShell } from "@/components/layout/app-shell";
import { AppLoading } from "@/components/loading";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const mounted = useMounted();
  const authenticated = useStore((s) => s.authenticated);
  const onboarded = useStore((s) => s.data.profile.onboarded);

  React.useEffect(() => {
    if (!mounted) return;
    if (!authenticated) {
      router.replace("/login");
    } else if (!onboarded) {
      router.replace("/onboarding");
    }
  }, [mounted, authenticated, onboarded, router]);

  if (!mounted || !authenticated || !onboarded) {
    return <AppLoading />;
  }

  return <AppShell>{children}</AppShell>;
}
