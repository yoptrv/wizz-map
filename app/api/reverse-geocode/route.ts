import { getSession } from "@/app/lib/auth";
import { matchAddresses } from "@/app/lib/address-matcher";
import { recordError, recordRequest } from "@/app/lib/app-metrics";
import { checkRateLimit, checkUserIpRateLimit } from "@/app/lib/rate-limit";
import { LIMITS, nominatimResponseSchema, reverseGeocodeInputSchema } from "@/app/lib/schemas";

const cache = new Map<string, { address: string; expiresAt: number }>();
let inFlight = false;
const attribution = "© OpenStreetMap contributors";

function unchecked(reason: string, retryAfter?: number) {
  recordError("geocode");
  return Response.json({ resolvedAddress: null, matchStatus: "unchecked", matchReason: reason }, {
    headers: { "Cache-Control": "no-store", ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}) },
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return Response.json({ message: "Sesi berakhir. Silakan masuk kembali." }, { status: 401 });
  recordRequest("geocode");
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ message: "Asal permintaan tidak diizinkan." }, { status: 403 });
  const input = reverseGeocodeInputSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ message: "Koordinat Indonesia dan alamat maksimal 2000 karakter diperlukan." }, { status: 400 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const limit = checkUserIpRateLimit("geocode", session.role, ip, 1, LIMITS.geocodeIntervalMs);
  if (!limit.allowed) return unchecked("Batas pengecekan tercapai. Navigasi tetap dapat digunakan.", limit.retryAfter);
  const { latitude, longitude, photoAddress } = input.data;
  const key = `${latitude},${longitude}`;
  const now = Date.now();
  for (const [storedKey, entry] of cache) {
    if (entry.expiresAt <= now) cache.delete(storedKey);
  }
  const cached = cache.get(key);
  if (cached) {
    const match = matchAddresses(photoAddress, cached.address);
    return Response.json({ resolvedAddress: cached.address, matchStatus: match.status, matchReason: match.reason, attribution }, { headers: { "Cache-Control": "no-store" } });
  }
  const userAgent = process.env.NOMINATIM_USER_AGENT;
  if (!userAgent?.trim()) return unchecked("Pengecekan alamat belum dikonfigurasi. Navigasi tetap dapat digunakan.");
  if (inFlight) return unchecked("Pengecekan alamat sedang sibuk. Navigasi tetap dapat digunakan.", 1);
  const providerLimit = checkRateLimit("geocode:provider", 1, LIMITS.geocodeIntervalMs);
  if (!providerLimit.allowed) return unchecked("Pengecekan alamat sedang sibuk. Navigasi tetap dapat digunakan.", providerLimit.retryAfter);
  inFlight = true;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), LIMITS.geocodeTimeoutMs);
  try {
    const url = new URL(process.env.NOMINATIM_REVERSE_URL || "https://nominatim.openstreetmap.org/reverse");
    if (url.protocol !== "https:") return unchecked("Konfigurasi layanan alamat perlu diperiksa.");
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("lat", String(latitude));
    url.searchParams.set("lon", String(longitude));
    const response = await fetch(url, {
      headers: { "Accept-Language": "id", "User-Agent": userAgent },
      signal: controller.signal, cache: "no-store",
    });
    if (!response.ok) return unchecked("Layanan alamat sedang bermasalah. Navigasi tetap dapat digunakan.");
    const parsed = nominatimResponseSchema.safeParse(await response.json());
    if (!parsed.success) return unchecked("Alamat belum ditemukan. Navigasi tetap dapat digunakan.");
    const address = parsed.data.display_name;
    if (cache.size >= LIMITS.geocodeCacheEntries) cache.delete(cache.keys().next().value!);
    cache.set(key, { address, expiresAt: Date.now() + LIMITS.geocodeCacheTtlMs });
    const match = matchAddresses(photoAddress, address);
    return Response.json({ resolvedAddress: address, matchStatus: match.status, matchReason: match.reason, attribution }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return unchecked(controller.signal.aborted
      ? "Pengecekan alamat melewati 5 detik. Navigasi tetap dapat digunakan."
      : "Layanan alamat tidak dapat dihubungi. Navigasi tetap dapat digunakan.");
  } finally {
    clearTimeout(timeout);
    inFlight = false;
  }
}
