import { Icon } from "@/app/components/atoms/Icon";

export function CoordinatesBadge({
  latitude,
  longitude,
}: {
  latitude?: number;
  longitude?: number;
}) {
  return (
    <p className="flex items-center gap-2 rounded-lg bg-[#F8FAFC] px-3 py-2.5 font-mono text-sm font-medium tabular-nums text-ink">
      <Icon name="pin" className="size-[18px] text-brand" />
      {latitude !== undefined && longitude !== undefined
        ? `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
        : <span className="font-sans text-secondary">Koordinat belum tersedia</span>}
    </p>
  );
}
