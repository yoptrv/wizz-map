"use client";

import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/app/components/atoms/Button";
import { CoordinatesBadge } from "@/app/components/molecules/CoordinatesBadge";
import { ManualLocationForm } from "@/app/components/organisms/ManualLocationForm";
import { MapActions } from "@/app/components/organisms/MapActions";
import { buildGoogleMapsUrls } from "@/app/lib/maps-url";
import type { ExtractedLocation } from "@/app/types/survey";

// Only shown when the server has no configured home. Never persist this trip.
export function TemporaryHome({ className, children }: { className: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [trip, setTrip] = useState<ExtractedLocation | null>(null);
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        className={className}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        {children}
      </button>
      <dialog
        ref={dialog}
        aria-label="Tujuan pulang"
        onClose={() => {
          setOpen(false);
          setTrip(null);
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md space-y-3 rounded-2xl bg-white p-4 text-ink backdrop:bg-[#0F172A80]"
      >
        <p className="text-sm leading-5 text-secondary">
          Titik rumah belum diatur oleh pengelola. Isi tujuan untuk sekali jalan.
        </p>
        {trip ? (
          <>
            <p className="font-semibold">{trip.photoAddress || "Tujuan dari koordinat"}</p>
            {trip.latitude !== undefined && (
              <CoordinatesBadge latitude={trip.latitude} longitude={trip.longitude} />
            )}
            <MapActions {...buildGoogleMapsUrls(trip, { startNavigation: true })} />
            <Button onClick={close} variant="quiet">Tutup</Button>
          </>
        ) : open && (
          <ManualLocationForm initial={{}} includePhotoCode={false} onApply={setTrip} onCancel={close} />
        )}
      </dialog>
    </>
  );
}
