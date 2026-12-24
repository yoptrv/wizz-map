"use client";
import { useState } from "react";
import { Spinner } from "@/app/components/atoms/Spinner";
import { Icon } from "@/app/components/atoms/Icon";
import { Button } from "@/app/components/atoms/Button";
import { Alert } from "@/app/components/atoms/Alert";
import { ExtractionCard } from "@/app/components/organisms/ExtractionCard";
import { ManualLocationForm } from "@/app/components/organisms/ManualLocationForm";
import { MapActions } from "@/app/components/organisms/MapActions";
import { CoordinatesBadge } from "@/app/components/molecules/CoordinatesBadge";
import type {
  ExtractedLocation,
  HistoryEntry,
  QueueItem,
} from "@/app/types/survey";
type Props = {
  items: QueueItem[];
  history: HistoryEntry[];
  onRemove: (id: string) => void;
  onSave: (id: string) => void;
  onEdit: (id: string, data: ExtractedLocation) => void;
};
function QueueRow({
  item,
  history,
  onRemove,
  onSave,
  onEdit,
}: Omit<Props, "items"> & { item: QueueItem }) {
  const [manual, setManual] = useState(false);
  const status = item.status;
  const busy = ["compressing", "extracting", "matching", "saving"].includes(
    status.stage,
  );
  const code =
    "data" in status ? status.data.photoCode?.trim().toUpperCase() : undefined;
  const duplicate = Boolean(
    code &&
    history.some(
      (entry) => entry.data.photoCode?.trim().toUpperCase() === code,
    ),
  );
  const savedEntry =
    status.stage === "saved"
      ? history.find((entry) => entry.id === status.id)
      : undefined;
  const remove = (
    <button
      type="button"
      aria-label={`Hapus ${item.name} dari antrean`}
      disabled={busy}
      onClick={() => onRemove(item.id)}
      className="flex min-h-12 w-12 shrink-0 items-center justify-center rounded-xl text-secondary hover:bg-danger-soft hover:text-danger active:bg-danger-soft disabled:text-control"
    >
      <Icon name="trash" />
    </button>
  );
  const filename = (
    <h3 className="min-w-0 truncate text-sm font-medium text-secondary" title={item.name}>
      {item.name}
    </h3>
  );
  return (
    <article className="panel space-y-3">
      {status.stage !== "ready" && status.stage !== "saving" && (
        <div className="-mr-2 -mt-2 flex items-center justify-between gap-2">
          {filename}
          {remove}
        </div>
      )}
      {status.stage === "queued" && (
        <p className="text-sm text-secondary">Menunggu giliran</p>
      )}
      {status.stage === "compressing" && <Spinner label="Mengompres foto…" />}
      {status.stage === "extracting" && <Spinner label="Membaca teks…" />}
      {status.stage === "matching" && <Spinner label="Menyiapkan tujuan…" />}
      {(status.stage === "ready" || status.stage === "saving") && (
        <ExtractionCard
          filename={filename}
          remove={remove}
          data={status.data}
          match={status.match}
          duplicate={duplicate}
          saving={status.stage === "saving"}
          onSave={() => onSave(item.id)}
          onEdit={(data) => onEdit(item.id, data)}
        />
      )}
      {status.stage === "needs_manual" && (
        <>
          <Alert>{status.reason}</Alert>
          <ManualLocationForm
            initial={status.partial}
            onApply={(data) => onEdit(item.id, data)}
            onCancel={() => onRemove(item.id)}
          />
        </>
      )}
      {status.stage === "error" && (
        <>
          <Alert error>{status.message}</Alert>
          <p className="text-sm text-secondary">
            Unggah ulang foto yang lebih jelas atau isi tujuan manual.
          </p>
          <Button variant="secondary" onClick={() => setManual(true)}>
            Isi manual
          </Button>
          {manual && (
            <ManualLocationForm
              initial={{}}
              onApply={(data) => onEdit(item.id, data)}
              onCancel={() => setManual(false)}
            />
          )}
        </>
      )}
      {status.stage === "saved" && (
        <>
          <p role="status" className="font-semibold text-success">
            Tersimpan di kunjungan
          </p>
          {savedEntry && (
            <>
              <p className="break-words text-lg font-bold">
                {savedEntry.data.photoAddress || "Tujuan berdasarkan koordinat"}
              </p>
              <CoordinatesBadge
                latitude={savedEntry.data.latitude}
                longitude={savedEntry.data.longitude}
              />
            </>
          )}
          <MapActions
            mapsSearchUrl={status.mapsSearchUrl}
            mapsDirUrl={status.mapsDirUrl}
          />
        </>
      )}
    </article>
  );
}
export function BatchQueueList({ items, ...props }: Props) {
  const completed = items.filter((item) =>
    ["ready", "needs_manual", "saved", "error"].includes(item.status.stage),
  ).length;
  return (
    <section aria-label="Antrean foto" className="space-y-3 pt-1">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-bold tracking-tight">Antrean foto</h2>
        <p aria-live="polite" className="text-xs font-medium tabular-nums text-secondary">
          {items.length ? `${completed} / ${items.length} selesai dibaca` : "0 foto"}
        </p>
      </div>
      {!items.length && (
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3">
          <Icon name="photo" className="size-7 text-muted" />
          <div>
            <h3 className="text-sm font-semibold">Belum ada foto</h3>
            <p className="mt-0.5 text-[0.8125rem] leading-5 text-secondary">
              Alamat dan koordinat akan muncul di sini.
            </p>
          </div>
        </div>
      )}
      {items.map((item) => (
        <QueueRow key={item.id} item={item} {...props} />
      ))}
    </section>
  );
}
