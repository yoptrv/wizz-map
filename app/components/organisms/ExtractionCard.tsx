"use client";
import { useState } from "react";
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
  data,
  match,
  duplicate,
  saving,
  onSave,
  onEdit,
}: {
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
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-lg font-semibold leading-7">
          {data.photoAddress || "Tujuan berdasarkan koordinat"}
        </p>
        <CoordinatesBadge latitude={data.latitude} longitude={data.longitude} />
      </div>
      {(data.photoCode || data.photoTimestampText || data.visitNoteRaw) && (
        <div className="space-y-1.5 text-sm leading-5 text-muted">
          {data.photoCode && (
            <p className="break-all font-mono tabular-nums">Kode · {data.photoCode}</p>
          )}
          {data.photoTimestampText && <p>{data.photoTimestampText}</p>}
          {data.visitNoteRaw && <p>Catatan foto · {data.visitNoteRaw}</p>}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <Badge tone={tones[match.status]}>{labels[match.status]}</Badge>
        <p className="text-sm leading-6 text-muted">{match.reason}</p>
      </div>
      {match.resolvedAddress && (
        <div className="text-sm leading-6 text-muted">
          <p>{match.resolvedAddress}</p>
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center text-xs underline"
          >
            © OpenStreetMap contributors
          </a>
        </div>
      )}
      {duplicate && <Alert>Kode foto sudah tersimpan di riwayat.</Alert>}
      <MapActions {...urls} />
      <div className="grid grid-cols-2 gap-2">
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
          Edit tujuan
        </Button>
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
    </div>
  );
}
