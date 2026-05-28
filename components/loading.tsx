import { Logo } from "@/components/brand";
import { Skeleton } from "@/components/ui/skeleton";

/** Full-app skeleton shown while the local store hydrates. */
export function AppLoading() {
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r bg-card p-4 lg:flex">
        <div className="mb-6 px-2">
          <Logo />
        </div>
        <div className="space-y-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-full" />
          ))}
        </div>
      </aside>
      <div className="lg:pl-64">
        <header className="flex h-14 items-center gap-3 border-b px-4 lg:px-8">
          <Skeleton className="size-8 rounded-lg lg:hidden" />
          <div className="flex-1" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </header>
        <main className="mx-auto max-w-6xl px-4 pt-6 lg:px-8">
          <Skeleton className="h-8 w-52" />
          <Skeleton className="mt-2 h-4 w-72" />
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <Skeleton className="h-72 rounded-2xl lg:col-span-2" />
            <Skeleton className="h-72 rounded-2xl" />
          </div>
        </main>
      </div>
    </div>
  );
}
