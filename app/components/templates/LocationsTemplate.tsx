import type { ReactNode } from "react";
export function LocationsTemplate({
  count,
  filters,
  children,
  maintenance,
}: {
  count: string;
  filters: ReactNode;
  children: ReactNode;
  maintenance: ReactNode;
}) {
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold tracking-tight">Kunjungan</h1>
        <p aria-live="polite" className="rounded-full bg-tint px-3 py-1 text-sm font-semibold tabular-nums text-brand">
          {count}
        </p>
      </div>
      {filters}
      <section aria-label="Daftar kunjungan" className="space-y-4">
        {children}
      </section>
      {maintenance}
    </>
  );
}
