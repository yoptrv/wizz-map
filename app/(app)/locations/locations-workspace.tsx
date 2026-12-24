"use client";
import { useState } from "react";
import { Icon } from "@/app/components/atoms/Icon";
import { Alert } from "@/app/components/atoms/Alert";
import { Button } from "@/app/components/atoms/Button";
import { Spinner } from "@/app/components/atoms/Spinner";
import { DateFilter } from "@/app/components/molecules/DateFilter";
import { StatusFilter } from "@/app/components/molecules/StatusFilter";
import { LocationCard } from "@/app/components/organisms/LocationCard";
import { LocationsTemplate } from "@/app/components/templates/LocationsTemplate";
import { useLocalHistory } from "@/app/store/use-local-history";
import {
  clearHistory,
  deleteHistory,
  deleteHistoryBefore,
  updateVisit,
} from "@/app/lib/local-history";
import type { VisitStatus } from "@/app/types/survey";
import { dateKey } from "@/app/utils/format-date";

const filters = [
  { value: "", label: "Semua" },
  { value: "pending", label: "Pending" },
  { value: "visited", label: "Selesai" },
  { value: "reschedule", label: "Ulang" },
  { value: "not_found", label: "Tidak ada" },
] as const satisfies readonly { value: VisitStatus | ""; label: string }[];

export function LocationsWorkspace() {
  const history = useLocalHistory();
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("");
  const [cutoff, setCutoff] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const entries = history.entries.filter(
    (entry) =>
      (!date || dateKey(entry.createdAt) === date) &&
      (!status || entry.status === status),
  );
  async function clean(all: boolean) {
    if (
      !window.confirm(
        all
          ? "Bersihkan seluruh riwayat pada perangkat ini?"
          : `Hapus riwayat sebelum ${cutoff}?`,
      )
    )
      return;
    setBusy(true);
    setMessage("");
    try {
      if (all) await clearHistory();
      else await deleteHistoryBefore(cutoff);
      setMessage("Riwayat berhasil dibersihkan.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Riwayat gagal dibersihkan.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <LocationsTemplate
      count={date || status
        ? `${entries.length} dari ${history.entries.length} tujuan`
        : `${history.entries.length} tujuan`}
      filters={
        <div>
          <StatusFilter value={status} onChange={setStatus} options={filters} />
          <div className="flex items-center gap-1">
            <DateFilter value={date} onChange={setDate} compact />
            {(date || status) && (
              <button
                type="button"
                className="flex min-h-12 w-12 items-center justify-center rounded-full text-brand active:bg-tint"
                aria-label="Reset filter"
                title="Reset filter"
                onClick={() => {
                  setDate("");
                  setStatus("");
                }}
              >
                <Icon name="close" />
              </button>
            )}
          </div>
          {history.error && <Alert error>{history.error}</Alert>}
        </div>
      }
      maintenance={
        <>
          {(history.entries.length > 0 || history.error) && (
            <details className="disclosure rounded-xl border border-line bg-white px-4">
              <summary>
                Kelola riwayat
                <Icon name="chevron" className="ml-auto size-4" />
              </summary>
              <div className="space-y-3 pb-4 pt-2">
                <DateFilter
                  label="Hapus riwayat sebelum tanggal"
                  value={cutoff}
                  onChange={setCutoff}
                />
                <div className="grid gap-3 min-[420px]:grid-cols-2">
                  <Button
                    variant="danger"
                    disabled={!cutoff || busy || !history.ready}
                    onClick={() => void clean(false)}
                  >
                    Hapus yang lama
                  </Button>
                  <Button
                    variant="danger"
                    disabled={busy || !history.ready}
                    onClick={() => void clean(true)}
                  >
                    <Icon name="trash" className="size-4" />
                    Bersihkan semua
                  </Button>
                </div>
              </div>
            </details>
          )}
          {message && <Alert>{message}</Alert>}
        </>
      }
    >
      {!history.ready ? (
        <Spinner label="Membaca riwayat…" />
      ) : !entries.length ? (
        <div className="panel text-center">
          <Icon name="history" className="mx-auto mb-3 size-8 text-brand" />
          <h2 className="font-semibold">
            {date || status
              ? "Tidak ada kunjungan yang sesuai"
              : "Belum ada kunjungan tersimpan"}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-5 text-secondary">
            {date || status
              ? "Ubah atau reset filter untuk melihat tujuan lainnya."
              : "Simpan tujuan dari tab Scan untuk melihatnya di sini."}
          </p>
        </div>
      ) : (
        entries.map((entry) => (
          <LocationCard
            key={`${entry.id}:${entry.status}:${entry.note}`}
            entry={entry}
            onUpdate={updateVisit}
            onDelete={deleteHistory}
          />
        ))
      )}
    </LocationsTemplate>
  );
}
