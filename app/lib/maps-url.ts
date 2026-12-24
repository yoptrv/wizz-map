import { coordinatesSchema } from "@/app/lib/schemas";
import type { ExtractedLocation } from "@/app/types/survey";

export function isAllowedGoogleMapsUrl(value: string): boolean {
  try {
    if (value !== value.trim() || /[\u0000-\u0020\\]/.test(value)) return false;
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "www.google.com" &&
      url.port === "" && url.username === "" && url.password === "" &&
      url.pathname.startsWith("/maps/");
  } catch {
    return false;
  }
}

export function buildGoogleMapsUrls(
  location: Pick<ExtractedLocation, "latitude" | "longitude" | "photoAddress">,
  { startNavigation = false } = {},
) {
  const coordinates = coordinatesSchema.safeParse(location);
  const query = coordinates.success
    ? `${coordinates.data.latitude},${coordinates.data.longitude}`
    : location.photoAddress.trim();
  if (!query) return { mapsSearchUrl: null, mapsDirUrl: null };
  const search = new URL("https://www.google.com/maps/search/");
  search.searchParams.set("api", "1");
  search.searchParams.set("query", query);
  const mapsSearchUrl = search.toString();
  let mapsDirUrl: string | null = null;
  if (coordinates.success) {
    const directions = new URL("https://www.google.com/maps/dir/");
    directions.searchParams.set("api", "1");
    directions.searchParams.set("destination", query);
    if (startNavigation) directions.searchParams.set("dir_action", "navigate");
    mapsDirUrl = directions.toString();
  }
  if (!isAllowedGoogleMapsUrl(mapsSearchUrl) || (mapsDirUrl && !isAllowedGoogleMapsUrl(mapsDirUrl))) {
    throw new Error("Link Google Maps tidak valid.");
  }
  return { mapsSearchUrl, mapsDirUrl };
}

export function buildHomeDirectionsUrl(latitude?: string, longitude?: string) {
  if (!latitude?.trim() || !longitude?.trim()) return null;
  return buildGoogleMapsUrls(
    { latitude: Number(latitude), longitude: Number(longitude), photoAddress: "" },
    { startNavigation: true },
  ).mapsDirUrl;
}
