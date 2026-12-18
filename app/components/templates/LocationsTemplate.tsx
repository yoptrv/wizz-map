import type { ReactNode } from "react";
export function LocationsTemplate({
  filters,
  children,
  maintenance,
}: {
  filters: ReactNode;
  children: ReactNode;
  maintenance: ReactNode;
}) {
  return (
    <>
      <div>
        <h1 className="page-heading">Kunjungan</h1>
        <p className="mt-2 text-sm leading-6 text-muted sm:text-base">
          Browser ini menyimpan hingga 200 tujuan terbaru.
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
