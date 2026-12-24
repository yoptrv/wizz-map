import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "WizzMaps",
    short_name: "WizzMaps",
    description: "Pendamping kunjungan lapangan WizzMaps",
    lang: "id",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#F1F5F9",
    theme_color: "#0369A1",
    icons: [
      { src: "/assets/icon.webp", sizes: "384x384", type: "image/webp", purpose: "any" },
      { src: "/assets/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/assets/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
