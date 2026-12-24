"use client";
import { useId, useState, type FormEvent } from "react";
import { Icon } from "@/app/components/atoms/Icon";
import { Button } from "@/app/components/atoms/Button";
import { Badge } from "@/app/components/atoms/Badge";
import { Alert } from "@/app/components/atoms/Alert";
import { CoordinatesBadge } from "@/app/components/molecules/CoordinatesBadge";
import { StatusSelect } from "@/app/components/molecules/StatusSelect";
import { MapActions } from "@/app/components/organisms/MapActions";
import { formatDate } from "@/app/utils/format-date";
import { VISIT_OPTIONS, visitStatusSchema } from "@/app/lib/schemas";
import type { HistoryEntry, VisitStatus } from "@/app/types/survey";
const statusTone = {
  visited: "success",
  pending: "neutral",
  not_found: "danger",
  reschedule: "warning",
} as const;

const statusBorder = {
  visited: "border-l-success",
  pending: "border-l-brand",
  not_found: "border-l-danger",
  reschedule: "border-l-warning",
} as const;

export function LocationCard({
  entry,
  onUpdate,
  onDelete,
}: {
  entry: HistoryEntry;
  onUpdate: (id: string, status: VisitStatus, note: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const id = useId();
  const [status, setStatus] = useState(entry.status);
  const [note, setNote] = useState(entry.note);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await onUpdate(entry.id, status, note);
      setMessage("Kunjungan diperbarui.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Perubahan belum tersimpan.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!window.confirm("Hapus tujuan ini dari riwayat perangkat?")) return;
    setBusy(true);
    try {
      await onDelete(entry.id);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Tujuan gagal dihapus.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className={`panel space-y-3 border-l-[3px] ${statusBorder[entry.status]}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone={statusTone[entry.status]}>
          {VISIT_OPTIONS.find((option) => option.value === entry.status)?.label}
        </Badge>
        <p className="text-xs tabular-nums text-secondary">
          <span className="sr-only">Disimpan </span>{formatDate(entry.createdAt)}
        </p>
      </div>
      <div className="space-y-2">
        <h2 className="text-lg font-bold leading-6">
          {entry.data.photoAddress || "Tujuan berdasarkan koordinat"}
        </h2>
        <CoordinatesBadge
          latitude={entry.data.latitude}
          longitude={entry.data.longitude}
        />
      </div>
      {entry.data.photoCode && (
        <p className="break-all font-mono text-sm tabular-nums text-muted">
          Kode · {entry.data.photoCode}
        </p>
      )}
      {entry.note && <p className="whitespace-pre-line text-sm text-secondary">{entry.note}</p>}
      <MapActions
        mapsSearchUrl={entry.mapsSearchUrl}
        mapsDirUrl={entry.mapsDirUrl}
      />
      <details className="disclosure border-t border-line">
        <summary>
          <Icon name="edit" className="size-4 text-brand" />
          Status dan catatan
          <Icon name="chevron" className="ml-auto size-4" />
        </summary>
        <form onSubmit={submit} className="space-y-3 pt-2">
          <StatusSelect
            value={status}
            options={VISIT_OPTIONS}
            disabled={busy}
            onChange={(value) => {
              const parsed = visitStatusSchema.safeParse(value);
              if (parsed.success) setStatus(parsed.data);
            }}
          />
          <label
            htmlFor={`${id}-note`}
            className="block space-y-2 text-sm font-semibold"
          >
            <span className="block">Catatan lapangan</span>
            <textarea
              id={`${id}-note`}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={2000}
              disabled={busy}
              placeholder="Tambahkan hasil kunjungan…"
              className="field min-h-24"
            />
          </label>
          <div className="grid gap-3 min-[460px]:grid-cols-2">
            <Button type="submit" variant="secondary" disabled={busy}>
              <Icon name="check" className="size-4" />
              {busy ? "Menyimpan…" : "Simpan perubahan"}
            </Button>
            <Button variant="danger" onClick={remove} disabled={busy}>
              <Icon name="trash" className="size-4" />
              Hapus tujuan
            </Button>
          </div>
        </form>
      </details>
      {message && <Alert>{message}</Alert>}
    </article>
  );
}
