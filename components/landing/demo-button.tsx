"use client";

import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Button, type ButtonProps } from "@/components/ui/button";

export function DemoButton({
  children = "Lihat Demo",
  ...props
}: ButtonProps) {
  const router = useRouter();
  const loginDemo = useStore((s) => s.loginDemo);
  return (
    <Button
      {...props}
      onClick={() => {
        loginDemo();
        router.push("/dashboard");
      }}
    >
      {children}
    </Button>
  );
}
