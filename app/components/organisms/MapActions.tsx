"use client";
import { useState } from "react";
import { Icon } from "@/app/components/atoms/Icon";
import { Button, buttonClass } from "@/app/components/atoms/Button";
import { isAllowedGoogleMapsUrl } from "@/app/lib/maps-url";
import { copyToClipboard } from "@/app/utils/clipboard";
import { buildWhatsAppShareUrl } from "@/app/utils/share-whatsapp";
export function MapActions({
  mapsSearchUrl,
  mapsDirUrl,
}: {
  mapsSearchUrl: string | null;
  mapsDirUrl: string | null;
}) {
  const [message, setMessage] = useState("");
  if (!mapsSearchUrl || !isAllowedGoogleMapsUrl(mapsSearchUrl)) return null;
  const direction =
    mapsDirUrl && isAllowedGoogleMapsUrl(mapsDirUrl) ? mapsDirUrl : null;
  const search = mapsSearchUrl;
  async function copy() {
    try {
      await copyToClipboard(direction || search);
      setMessage("Link tersalin.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Link belum tersalin.",
      );
    }
  }
  return (
    <div className="space-y-1">
      <a
        href={direction || search}
        target="_blank"
        rel="noopener noreferrer"
        className={`${buttonClass()} w-full`}
      >
        <Icon name="navigate" className="size-5 fill-current" />
        {direction ? "Navigasi" : "Buka Maps"}
      </a>
      <div className="grid grid-cols-3 gap-1">
        <a
          href={search}
          aria-label="Pin lokasi di Google Maps"
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass("subtle")}
        >
          <Icon name="pin" />
          Pin
        </a>
        <Button variant="subtle" onClick={copy} aria-label="Salin tautan Maps">
          <Icon name="copy" />
          Salin
        </Button>
        <a
          href={buildWhatsAppShareUrl(direction || search)}
          aria-label="WA, bagikan lewat WhatsApp"
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass("subtle")}
        >
          <Icon name="share" />
          WA
        </a>
      </div>
      {message && (
        <p role="status" className="text-center text-sm text-secondary">
          {message}
        </p>
      )}
    </div>
  );
}
