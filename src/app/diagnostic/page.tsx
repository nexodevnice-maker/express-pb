import type { Metadata } from "next";
import { DeviceCheck } from "./DeviceCheck";

export const metadata: Metadata = {
  title: "Contrôle de cet appareil",
  robots: { index: false, follow: false },
};

/**
 * Page de contrôle (ADR-098) : ouverte sur un téléphone, elle dit en clair
 * quelle version il reçoit et ce que son navigateur fait des animations. Elle
 * ne modifie rien au site. Créée parce que, sur l'iPhone de l'utilisateur,
 * rien ne bougeait alors que tout fonctionnait dans Chrome.
 */
export default function DiagnosticPage() {
  return (
    <div data-rv-off className="mx-auto max-w-xl px-4 pb-24 pt-10 sm:px-6 sm:pt-16">
      <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.02em] text-[var(--color-fg-strong)]">
        Contrôle de cet appareil
      </h1>
      <p className="mt-3 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
        Ce que ce téléphone reçoit du site, et ce que son navigateur fait des animations.
      </p>
      <DeviceCheck />
    </div>
  );
}
