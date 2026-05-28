import Link from "next/link";
import { CircleDollarSign } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  href = "/",
  showText = true,
}: {
  className?: string;
  href?: string;
  showText?: boolean;
}) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5", className)}>
      <span className="brand-mark flex size-9 items-center justify-center rounded-xl text-white shadow-soft">
        <CircleDollarSign className="size-5" />
      </span>
      {showText && (
        <span className="text-lg font-extrabold tracking-tight text-foreground">
          Money<span className="text-primary">gement</span>
        </span>
      )}
    </Link>
  );
}
