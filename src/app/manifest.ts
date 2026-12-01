import type { MetadataRoute } from "next";
import { business } from "@/config/business";

/**
 * Ce qui permet de poser Express PB sur l'écran d'accueil (ADR-085). `/mon-suivi` envoie
 * vers l'espace si le client est connecté, vers la connexion sinon.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/mon-suivi",
    name: business.name,
    short_name: business.name,
    description: "Votre dossier, vos gains et vos offres Express PB.",
    lang: "fr",
    start_url: "/mon-suivi",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/brand/app-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/app-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/app-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
