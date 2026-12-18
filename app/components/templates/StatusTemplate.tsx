import type { ReactNode } from "react";
export function StatusTemplate({ children }: { children: ReactNode }) {
  return (
    <>
      <div>
        <h1 className="page-heading">Status sistem</h1>
        <p className="mt-2 text-sm leading-6 text-muted sm:text-base">
          Konfigurasi dan aktivitas layanan sejak server dimulai.
        </p>
      </div>
      {children}
    </>
  );
}
