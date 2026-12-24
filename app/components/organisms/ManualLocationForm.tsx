"use client";
import { useId, useState, type FormEvent } from "react";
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
}: {
  initial: Partial<ExtractedLocation>;
  includePhotoCode?: boolean;
  onApply: (data: ExtractedLocation) => void;
  onCancel: () => void;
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
    <form
      onSubmit={submit}
      className="space-y-4 border-t border-line pt-5"
    >
      <h3 className="text-lg font-semibold">Periksa tujuan</h3>
      <FormField
        id={`${id}-address`}
        name="photoAddress"
        label="Alamat tujuan"
        defaultValue={initial.photoAddress ?? ""}
        maxLength={2000}
      />
      <div className="grid grid-cols-2 gap-3">
        <FormField
          id={`${id}-latitude`}
          name="latitude"
          label="Latitude"
          inputMode="decimal"
          defaultValue={initial.latitude ?? ""}
          placeholder="−6.123456"
        />
        <FormField
          id={`${id}-longitude`}
          name="longitude"
          label="Longitude"
          inputMode="decimal"
          defaultValue={initial.longitude ?? ""}
          placeholder="106.123456"
        />
      </div>
      {includePhotoCode && (
        <FormField
          id={`${id}-code`}
          name="photoCode"
          label="Kode foto (opsional)"
          defaultValue={initial.photoCode ?? ""}
          maxLength={100}
        />
      )}
      {error && <Alert error>{error}</Alert>}
      <div className="grid grid-cols-2 gap-3">
        <Button type="submit" variant="secondary">
          Terapkan
        </Button>
        <Button variant="quiet" onClick={onCancel}>
          Batal
        </Button>
      </div>
    </form>
  );
}
