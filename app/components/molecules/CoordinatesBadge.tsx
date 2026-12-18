import { Icon } from "@/app/components/atoms/Icon";

export function CoordinatesBadge({
  latitude,
  longitude,
}: {
  latitude?: number;
  longitude?: number;
}) {
  return (
    <p className="flex items-center gap-2 font-mono text-sm font-medium tabular-nums text-brand-dark">
      <Icon name="pin" className="size-[18px]" />
      {latitude !== undefined && longitude !== undefined
        ? `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
        : "Koordinat belum tersedia"}
    </p>
  );
}
