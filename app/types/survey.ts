import type { z } from "zod";
import type {
  addressMatchSchema,
  extractedLocationSchema,
  loginSchema,
  roleSchema,
  sessionSchema,
  visitStatusSchema,
  historyEntrySchema,
} from "@/app/lib/schemas";

export type Role = z.infer<typeof roleSchema>;
export type Session = z.infer<typeof sessionSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VisitStatus = z.infer<typeof visitStatusSchema>;
export type ExtractedLocation = z.infer<typeof extractedLocationSchema>;
export type AddressMatchResult = z.infer<typeof addressMatchSchema>;
export type HistoryEntry = z.infer<typeof historyEntrySchema>;
export type QueueItem = {
  id: string;
  name: string;
  revision: number;
  status: QueueItemStatus;
};

export type QueueItemStatus =
  | { stage: "queued" }
  | { stage: "compressing" }
  | { stage: "extracting" }
  | { stage: "matching"; data: ExtractedLocation }
  | {
      stage: "ready";
      data: ExtractedLocation;
      match: AddressMatchResult;
      isDuplicate: boolean;
    }
  | {
      stage: "needs_manual";
      partial: Partial<ExtractedLocation>;
      reason: string;
    }
  | { stage: "saving"; data: ExtractedLocation; match: AddressMatchResult }
  | {
      stage: "saved";
      id: string;
      mapsSearchUrl: string;
      mapsDirUrl: string | null;
    }
  | { stage: "error"; message: string; retryable: boolean };
