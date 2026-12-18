import process from "node:process";
type Service = "ocr" | "geocode";
type MetricsState = { startedAt: string } & Record<
  Service,
  { requests: number; lastErrorAt: string | null }
>;
const processState = process as typeof process & {
  wizzmapsMetrics?: MetricsState;
};
// Route and page bundles share the same counters within this server process.
const metrics = (processState.wizzmapsMetrics ??= {
  startedAt: new Date().toISOString(),
  ocr: { requests: 0, lastErrorAt: null },
  geocode: { requests: 0, lastErrorAt: null },
});

export function recordRequest(service: Service) {
  metrics[service].requests += 1;
}

export function recordError(service: Service) {
  metrics[service].lastErrorAt = new Date().toISOString();
}

export function getAppMetrics() {
  return {
    startedAt: metrics.startedAt,
    ocr: { ...metrics.ocr },
    geocode: { ...metrics.geocode },
  };
}
