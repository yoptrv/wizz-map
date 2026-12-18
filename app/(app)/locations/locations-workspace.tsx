"use client";
import { useState } from "react";
import { Icon } from "@/app/components/atoms/Icon";
import { Alert } from "@/app/components/atoms/Alert";
import { Button } from "@/app/components/atoms/Button";
import { Spinner } from "@/app/components/atoms/Spinner";
import { DateFilter } from "@/app/components/molecules/DateFilter";
import { StatusSelect } from "@/app/components/molecules/StatusSelect";
import { LocationCard } from "@/app/components/organisms/LocationCard";
import { LocationsTemplate } from "@/app/components/templates/LocationsTemplate";
import { useLocalHistory } from "@/app/store/use-local-history";
import {
  clearHistory,
  deleteHistory,
  deleteHistoryBefore,
  updateVisit,
} from "@/app/lib/local-history";
import { VISIT_OPTIONS } from "@/app/lib/schemas";
import { dateKey } from "@/app/utils/format-date";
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
      filters={
        <div className="panel space-y-4">
          <div className="grid gap-3 min-[420px]:grid-cols-2">
            <DateFilter value={date} onChange={setDate} />
            <StatusSelect
              label="Filter status"
              value={status}
              onChange={setStatus}
              options={[{ value: "", label: "Semua status" }, ...VISIT_OPTIONS]}
            />
          </div>
          {(date || status) && (
            <Button
              variant="quiet"
              onClick={() => {
                setDate("");
                setStatus("");
              }}
            >
              Reset filter
            </Button>
          )}
          {history.error && <Alert error>{history.error}</Alert>}
          <p aria-live="polite" className="text-sm font-medium tabular-nums text-muted">
            {entries.length} dari {history.entries.length} tujuan
          </p>
        </div>
      }
      maintenance={
        <section
          className="space-y-4 border-t border-line pt-6"
          aria-label="Kelola riwayat"
        >
          <h2 className="text-lg font-semibold">Kelola riwayat</h2>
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
          {message && <Alert>{message}</Alert>}
        </section>
      }
    >
      {!history.ready ? (
        <Spinner label="Membaca riwayat…" />
      ) : !entries.length ? (
        <div className="py-5 text-center">
          <Icon name="history" className="mx-auto mb-3 size-8 text-muted" />
          <h2 className="font-semibold">
            {date || status
              ? "Tidak ada kunjungan yang sesuai"
              : "Belum ada kunjungan tersimpan"}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
            {date || status
              ? "Ubah atau reset filter untuk melihat tujuan lainnya."
              : "Simpan tujuan dari halaman Foto lokasi untuk memulai riwayat."}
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
