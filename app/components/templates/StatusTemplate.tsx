import type { ReactNode } from "react";
export function StatusTemplate({ children }: { children: ReactNode }) {
  return (
    <>
      <div>
        <h1 className="page-heading">Status sistem</h1>
        <p className="mt-1 text-sm leading-5 text-secondary sm:text-base">
          Konfigurasi dan aktivitas layanan sejak server dimulai.
        </p>
      </div>
      {children}
    </>
  );
}
