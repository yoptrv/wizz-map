import type { ReactNode } from "react";
export function UploadTemplate({
  picker,
  queue,
}: {
  picker: ReactNode;
  queue: ReactNode;
}) {
  return (
    <>
      <div>
        <h1 className="page-heading">Foto lokasi</h1>
        <p className="mt-2 text-sm leading-6 text-muted sm:text-base">
          Baca koordinat dari foto untuk membuka tujuan di Google Maps.
        </p>
      </div>
      <section aria-label="Upload foto" className="overflow-hidden rounded-xl border border-line bg-white">
        {picker}
      </section>
      {queue}
    </>
  );
}
