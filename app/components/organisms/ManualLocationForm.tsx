"use client";
import { useId, useState, type FormEvent } from "react";
import { Icon } from "@/app/components/atoms/Icon";
import { Button } from "@/app/components/atoms/Button";
import { Alert } from "@/app/components/atoms/Alert";
import { FormField } from "@/app/components/molecules/FormField";
import { manualLocationSchema } from "@/app/lib/schemas";
import type { ExtractedLocation } from "@/app/types/survey";
export function ManualLocationForm({
  initial,
  includePhotoCode = true,
  onApply,
  onCancel,
  onClose = onCancel,
}: {
  initial: Partial<ExtractedLocation>;
  includePhotoCode?: boolean;
  onApply: (data: ExtractedLocation) => void;
  onCancel: () => void;
  onClose?: () => void;
}) {
  const [error, setError] = useState("");
  const id = useId();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const latitude = String(form.get("latitude") ?? "").trim();
    const longitude = String(form.get("longitude") ?? "").trim();
    const result = manualLocationSchema.safeParse({
      ...initial,
      photoAddress: String(form.get("photoAddress") ?? "").trim(),
      photoCode: String(form.get("photoCode") ?? "").trim() || undefined,
      latitude: latitude ? Number(latitude.replace(",", ".").replace("−", "-")) : undefined,
      longitude: longitude ? Number(longitude.replace(",", ".").replace("−", "-")) : undefined,
    });
    if (!result.success) {
      setError(
        "Isi alamat atau sepasang koordinat Indonesia yang valid. Latitude −11.5 hingga 6.5, longitude 94.5 hingga 141.5.",
      );
      return;
    }
    onApply(result.data);
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-bold">Periksa tujuan</h3>
        {!includePhotoCode && (
          <button
            type="button"
            aria-label="Tutup input tujuan"
            onClick={onClose}
            className="-my-2 -mr-2 flex min-h-12 w-12 items-center justify-center rounded-full text-secondary hover:text-brand active:bg-tint"
          >
            <Icon name="close" />
          </button>
        )}
      </div>
      <FormField
        id={`${id}-address`}
        name="photoAddress"
        label="Alamat tujuan"
        placeholder="Nama jalan atau tempat"
        defaultValue={initial.photoAddress ?? ""}
        maxLength={2000}
      />
      <div className="grid grid-cols-2 gap-3">
        <FormField
          id={`${id}-latitude`}
          name="latitude"
          label="Latitude"
          className="px-2.5 font-mono tabular-nums"
          inputMode="decimal"
          defaultValue={initial.latitude ?? ""}
          placeholder="−6.123456"
        />
        <FormField
          id={`${id}-longitude`}
          name="longitude"
          label="Longitude"
          className="px-2.5 font-mono tabular-nums"
          inputMode="decimal"
          defaultValue={initial.longitude ?? ""}
          placeholder="106.123456"
        />
      </div>
      {includePhotoCode && (
        <FormField
          id={`${id}-code`}
          name="photoCode"
          className="font-mono tabular-nums"
          label="Kode foto (opsional)"
          defaultValue={initial.photoCode ?? ""}
          maxLength={100}
        />
      )}
      {error && <Alert error>{error}</Alert>}
      <div className="grid grid-cols-[2fr_3fr] gap-3 pt-1">
        <Button variant="quiet" onClick={onCancel}>Batal</Button>
        <Button type="submit">Terapkan</Button>
      </div>
    </form>
  );
}
