"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** True only after hydration, so client-only state (cart in localStorage) never causes a mismatch. */
export function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
