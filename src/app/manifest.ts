import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KODA",
    short_name: "KODA",
    description: "Autonomous research and study agent.",
    start_url: "/",
    display: "standalone",
    background_color: "#122314",
    theme_color: "#122314",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
