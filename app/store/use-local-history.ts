"use client";
import { useMemo, useSyncExternalStore } from "react";
import {
  historySnapshot,
  parseHistory,
  subscribeHistory,
} from "@/app/lib/local-history";
const serverSnapshot = () => undefined;

export function useLocalHistory() {
  const raw = useSyncExternalStore(
    subscribeHistory,
    historySnapshot,
    serverSnapshot,
  );
  return useMemo(() => {
    try {
      return {
        entries: parseHistory(raw ?? null),
        ready: raw !== undefined,
        error: "",
      };
    } catch (error) {
      return {
        entries: [],
        ready: true,
        error:
          error instanceof Error
            ? error.message
            : "Riwayat tidak dapat dibaca.",
      };
    }
  }, [raw]);
}
