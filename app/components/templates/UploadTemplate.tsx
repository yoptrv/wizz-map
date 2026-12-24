import type { ReactNode } from "react";
export function UploadTemplate({
  manual,
  picker,
  queue,
}: {
  manual: ReactNode;
  picker: ReactNode;
  queue: ReactNode;
}) {
  return (
    <>
      <div>
        <h1 className="page-heading">Foto lokasi</h1>
        <p className="mt-2 text-sm leading-6 text-muted sm:text-base">
          Pilih foto lokasi atau isi tujuan manual untuk membukanya di Google Maps.
        </p>
      </div>
      {manual}
      <section aria-label="Upload foto" className="overflow-hidden rounded-xl border border-line bg-white">
        {picker}
      </section>
      {queue}
    </>
  );
}
