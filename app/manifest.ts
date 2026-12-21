import type { MetadataRoute } from "next";
import { en } from "@/content/en";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Brasa",
    short_name: "Brasa",
    description: en.meta.description,
    start_url: "/",
    display: "standalone",
    background_color: "#1c1a19",
    theme_color: "#1c1a19",
    icons: [
      { src: "/icon", sizes: "64x64", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
