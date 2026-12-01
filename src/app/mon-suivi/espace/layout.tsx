import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { espaceData } from "./espace-data";
import { EspaceShell, todoCount } from "./EspaceViews";
import EspaceLoading from "./loading";
import "./espace.css";

export const metadata: Metadata = {
  title: "Mon espace",
  robots: { index: false, follow: false },
};

async function Gate({ children }: { children: ReactNode }) {
  const data = await espaceData();
  return (
    <EspaceShell name={data.profil?.name || data.demandes[0]?.name || undefined} todo={todoCount(data)}>
      {children}
    </EspaceShell>
  );
}

/** Le cadre reste en place d'un onglet à l'autre, comme dans une application (ADR-085). */
export default function EspaceLayout({ children }: { children: ReactNode }) {
  return (
    <div className="rs-espace">
      <Suspense fallback={<EspaceLoading />}>
        <Gate>{children}</Gate>
      </Suspense>
    </div>
  );
}
