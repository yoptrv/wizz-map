import type {
  AddressMatchResult,
  QueueItem,
  QueueItemStatus,
} from "@/app/types/survey";
import { LIMITS } from "@/app/lib/schemas";

export type QueueAction =
  | { type: "add"; items: QueueItem[] }
  | { type: "remove"; id: string }
  | { type: "set"; id: string; status: QueueItemStatus; revision?: number }
  | { type: "match"; id: string; revision: number; match: AddressMatchResult };

export function queueReducer(
  state: QueueItem[],
  action: QueueAction,
): QueueItem[] {
  if (action.type === "add")
    return [...state, ...action.items].slice(0, LIMITS.batchPhotos);
  if (action.type === "remove")
    return state.filter((item) => item.id !== action.id);
  return state.map((item) => {
    if (item.id !== action.id) return item;
    if (action.type === "match") {
      if (item.revision !== action.revision || item.status.stage !== "ready")
        return item;
      return { ...item, status: { ...item.status, match: action.match } };
    }
    return {
      ...item,
      revision: action.revision ?? item.revision,
      status: action.status,
    };
  });
}
