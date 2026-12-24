import { Badge } from "@/app/components/atoms/Badge";
import { formatDate } from "@/app/utils/format-date";
import type { getAppMetrics } from "@/app/lib/app-metrics";
type Props = {
  readiness: Record<string, boolean>;
  version: string;
  nodeVersion: string;
  metrics: ReturnType<typeof getAppMetrics>;
};
export function DevStatusPanel({
  readiness,
  version,
  nodeVersion,
  metrics,
}: Props) {
  return (
    <div className="space-y-4">
      <section className="panel">
        <h2 className="mb-4 text-lg font-semibold">Konfigurasi</h2>
        <dl className="divide-y divide-line">
          {Object.entries(readiness).map(([key, value]) => (
            <div
              key={key}
              className="flex min-w-0 items-center justify-between gap-2 py-3 text-[0.8125rem] last:pb-0 sm:text-sm"
            >
              <dt className="break-all font-mono">{key}</dt>
              <dd className="shrink-0 font-mono">
                <Badge tone={value ? "success" : "danger"}>{String(value)}</Badge>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="panel">
        <h2 className="mb-4 text-lg font-semibold">Runtime</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-3 text-sm [&>dd]:text-right">
          <dt className="text-secondary">Versi aplikasi</dt>
          <dd className="font-mono">{version}</dd>
          <dt className="text-secondary">Node.js</dt>
          <dd className="font-mono">{nodeVersion}</dd>
          <dt className="text-secondary">Server dimulai</dt>
          <dd>{formatDate(metrics.startedAt)}</dd>
        </dl>
      </section>
      <section className="panel">
        <h2 className="mb-4 text-lg font-semibold">Permintaan layanan</h2>
        <div className="grid grid-cols-2 gap-4">
          {(["ocr", "geocode"] as const).map((service) => (
            <div key={service} className="border-t border-line pt-4">
              <h3 className="text-sm font-medium">
                {service === "ocr" ? "OCR" : "Geocoding"}
              </h3>
              <p className="my-2 text-2xl font-semibold tabular-nums">
                {metrics[service].requests}
              </p>
              <p className="text-sm leading-5 text-secondary">
                Error terakhir
                <br />
                {metrics[service].lastErrorAt
                  ? formatDate(metrics[service].lastErrorAt!)
                  : "Belum ada"}
              </p>
            </div>
          ))}
        </div>
      </section>
      <p className="text-sm leading-6 text-secondary">
        Jumlah permintaan dihitung per proses dan kembali ke nol saat server dimulai ulang.
      </p>
    </div>
  );
}
