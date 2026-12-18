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
  return (
    <article className="panel space-y-4">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
        <h3
          className="min-w-0 truncate text-sm font-medium text-muted"
          title={item.name}
        >
          {item.name}
        </h3>
        <Button
          variant="danger"
          className="shrink-0"
          disabled={busy}
          onClick={() => onRemove(item.id)}
        >
          <Icon name="trash" className="size-4" />
          Hapus
        </Button>
      </div>
      {status.stage === "queued" && (
        <p className="text-sm text-muted">Menunggu giliran</p>
      )}
      {status.stage === "compressing" && <Spinner label="Mengompres foto…" />}
      {status.stage === "extracting" && <Spinner label="Membaca teks…" />}
      {status.stage === "matching" && <Spinner label="Menyiapkan tujuan…" />}
      {(status.stage === "ready" || status.stage === "saving") && (
        <ExtractionCard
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
          <p className="text-sm text-muted">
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
          <p role="status" className="font-semibold text-emerald-900">
            Tersimpan di kunjungan
          </p>
          {savedEntry && (
            <>
              <p className="break-words text-lg font-semibold">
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
    <section aria-label="Antrean foto" className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold">Antrean foto</h2>
        <p aria-live="polite" className="text-sm tabular-nums text-muted">
          {items.length > 0 && `${completed} / ${items.length} selesai dibaca`}
        </p>
      </div>
      {!items.length && (
        <div className="flex flex-col items-center gap-2 border-t border-line px-5 py-5 text-center">
          <Icon name="photo" className="mb-1 size-8 text-muted" />
          <h3 className="font-semibold">Belum ada foto</h3>
          <p className="max-w-sm text-sm leading-6 text-muted">
            Alamat dan koordinat akan muncul di sini.
          </p>
        </div>
      )}
      {items.map((item) => (
        <QueueRow key={item.id} item={item} {...props} />
      ))}
    </section>
  );
}
