"use client";
import { useState, type ReactNode } from "react";
import { Icon } from "@/app/components/atoms/Icon";
import { Badge } from "@/app/components/atoms/Badge";
import { Button } from "@/app/components/atoms/Button";
import { Alert } from "@/app/components/atoms/Alert";
import { CoordinatesBadge } from "@/app/components/molecules/CoordinatesBadge";
import { buildGoogleMapsUrls } from "@/app/lib/maps-url";
import { MapActions } from "@/app/components/organisms/MapActions";
import { ManualLocationForm } from "@/app/components/organisms/ManualLocationForm";
import type { AddressMatchResult, ExtractedLocation } from "@/app/types/survey";
const labels = {
  matched: "Cocok",
  partial: "Periksa",
  mismatch: "Berbeda",
  unchecked: "Belum dicek",
};
const tones = {
  matched: "success",
  partial: "warning",
  mismatch: "danger",
  unchecked: "neutral",
} as const;
export function ExtractionCard({
  filename,
  remove,
  data,
  match,
  duplicate,
  saving,
  onSave,
  onEdit,
}: {
  filename: ReactNode;
  remove: ReactNode;
  data: ExtractedLocation;
  match: AddressMatchResult;
  duplicate: boolean;
  saving: boolean;
  onSave: () => void;
  onEdit: (data: ExtractedLocation) => void;
}) {
  const [editing, setEditing] = useState(false);
  const urls = buildGoogleMapsUrls(data);
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        {filename}
        <Badge tone={tones[match.status]}>{labels[match.status]}</Badge>
      </div>
      <p className="text-lg font-bold leading-6">
        {data.photoAddress || "Tujuan berdasarkan koordinat"}
      </p>
      <CoordinatesBadge latitude={data.latitude} longitude={data.longitude} />
      <p className="text-sm leading-5 text-secondary">{match.reason}</p>
      {duplicate && <Alert>Kode foto sudah tersimpan di riwayat.</Alert>}
      <MapActions {...urls} />
      <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
        <Button
          variant="secondary"
          disabled={saving || editing}
          onClick={onSave}
        >
          <Icon name="bookmark" className="size-4" />
          {saving ? "Menyimpan…" : "Simpan"}
        </Button>
        <Button
          variant="quiet"
          disabled={saving}
          aria-expanded={editing}
          onClick={() => setEditing(!editing)}
        >
          <Icon name="edit" className="size-4" />
          Edit
        </Button>
        {remove}
      </div>
      {editing && (
        <ManualLocationForm
          initial={data}
          onApply={(value) => {
            onEdit(value);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      )}
      {(data.photoCode || data.photoTimestampText || data.visitNoteRaw || match.resolvedAddress) && (
        <details className="disclosure border-t border-line">
          <summary>
            Detail foto dan alamat
            <Icon name="chevron" className="ml-auto size-4" />
          </summary>
          <div className="space-y-1.5 text-sm leading-5 text-secondary">
            {data.photoCode && <p className="break-all font-mono tabular-nums">Kode · {data.photoCode}</p>}
            {data.photoTimestampText && <p>{data.photoTimestampText}</p>}
            {data.visitNoteRaw && <p>Catatan foto · {data.visitNoteRaw}</p>}
            {match.resolvedAddress && (
              <>
                <p>{match.resolvedAddress}</p>
                <a
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center text-xs underline"
                >
                  © OpenStreetMap contributors
                </a>
              </>
            )}
          </div>
        </details>
      )}
    </div>
  );
}
