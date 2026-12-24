"use client";

import { useRef, useState } from "react";
import { Alert } from "@/app/components/atoms/Alert";
import { Button } from "@/app/components/atoms/Button";
import { CoordinatesBadge } from "@/app/components/molecules/CoordinatesBadge";
import { ManualLocationForm } from "@/app/components/organisms/ManualLocationForm";
import { MapActions } from "@/app/components/organisms/MapActions";
import { saveLocation } from "@/app/lib/local-history";
import { buildGoogleMapsUrls } from "@/app/lib/maps-url";
import type { ExtractedLocation } from "@/app/types/survey";

type DestinationState =
  | { stage: "editing"; data?: ExtractedLocation }
  | { stage: "ready" | "saving" | "saved"; data: ExtractedLocation };

export function ManualDestination({ historyReady }: { historyReady: boolean }) {
  const [state, setState] = useState<DestinationState | null>(null);
  const [error, setError] = useState("");
  const saving = useRef(false);

  async function save(data: ExtractedLocation) {
    if (!historyReady || saving.current) return;
    saving.current = true;
    setError("");
    setState({ stage: "saving", data });
    try {
      await saveLocation(data, {
        status: "unchecked",
        reason: "Tujuan diisi manual.",
      });
      setState({ stage: "saved", data });
    } catch (error) {
      setError(error instanceof Error ? error.message : "Tujuan belum tersimpan. Coba lagi.");
      setState({ stage: "ready", data });
    } finally {
      saving.current = false;
    }
  }

  if (!state) {
    return (
      <Button variant="secondary" onClick={() => setState({ stage: "editing" })}>
        Input tujuan manual
      </Button>
    );
  }

  if (state.stage === "editing") {
    const previous = state.data;
    return (
      <section aria-label="Input tujuan manual" className="panel">
        <ManualLocationForm
          initial={previous ?? {}}
          includePhotoCode={false}
          onApply={(data) => setState({ stage: "ready", data })}
          onCancel={() => setState(previous ? { stage: "ready", data: previous } : null)}
        />
      </section>
    );
  }

  const { data, stage } = state;
  return (
    <section aria-label="Tujuan manual" className="panel space-y-4">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">{data.photoAddress || "Tujuan dari koordinat"}</h2>
        {data.latitude !== undefined && (
          <CoordinatesBadge latitude={data.latitude} longitude={data.longitude} />
        )}
      </div>
      <MapActions {...buildGoogleMapsUrls(data)} />
      {error && <Alert error>{error}</Alert>}
      {stage === "saved" ? (
        <>
          <Alert>Tersimpan di Kunjungan.</Alert>
          <Button variant="quiet" onClick={() => setState(null)}>Tutup</Button>
        </>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            disabled={!historyReady || stage === "saving"}
            onClick={() => void save(data)}
          >
            {stage === "saving" ? "Menyimpan…" : "Simpan tujuan"}
          </Button>
          <Button
            variant="quiet"
            disabled={stage === "saving"}
            onClick={() => {
              setError("");
              setState({ stage: "editing", data });
            }}
          >
            Edit tujuan
          </Button>
          <Button
            variant="quiet"
            className="col-span-2"
            disabled={stage === "saving"}
            onClick={() => {
              setError("");
              setState(null);
            }}
          >
            Tutup
          </Button>
        </div>
      )}
    </section>
  );
}
