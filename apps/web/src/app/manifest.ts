import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "VICE CITY",
    short_name: "VICE CITY",
    description: "VICE CITY — un espace social pour partager, découvrir et communiquer.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#071426",
    theme_color: "#071426",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png"
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png"
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable"
      }
    ],
    categories: ["social", "communication"]
  };
}