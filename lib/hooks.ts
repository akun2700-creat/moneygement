"use client";

import { useEffect, useState } from "react";

/**
 * Returns false on the first (server + initial client) render, true after mount.
 * Gate any store-derived UI on this to avoid React hydration mismatches caused
 * by zustand reading persisted localStorage state that the server can't see.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
