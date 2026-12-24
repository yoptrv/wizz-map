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
      <h1 className="sr-only">Foto lokasi</h1>
      {manual}
      <section aria-label="Upload foto" className="space-y-1 rounded-2xl border border-dashed border-[#7DD3FC] bg-[#F0F9FF] px-3 pb-2 pt-4 sm:px-5">
        {picker}
      </section>
      {queue}
    </>
  );
}
