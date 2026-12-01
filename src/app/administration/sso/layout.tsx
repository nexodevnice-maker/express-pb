import type { Metadata, Viewport } from "next";
import "./admin.css";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { adminBadges, isAdmin } from "@/lib/admin-data";
import { AdminLogin } from "./AdminLogin";
import { AdminLogo, AdminShell } from "./AdminViews";
import AdminLoading from "./loading";

export const metadata: Metadata = {
  title: "Administration",
  robots: { index: false, follow: false },
  /* Posée sur l'écran d'accueil, l'administration s'ouvre sur le panel et
     s'appelle « Express Gestion » (ADR-102), pas sur « Mon suivi ». */
  manifest: "/administration/sso/app.webmanifest",
  /* Barre d'état translucide : le cockpit de nuit monte jusqu'en haut de
     l'écran, sous l'heure et la batterie (ADR-104). */
  appleWebApp: { capable: true, title: "Express Gestion", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#040a14",
  colorScheme: "dark",
  /* Le dock et la barre du haut respectent l'encoche et la barre d'accueil. */
  viewportFit: "cover",
};

/**
 * Sans session : la page de connexion, et rien d'autre. Avec une session : le cadre,
 * qui reste en place d'une page à l'autre (ADR-081). Les compteurs ne le retardent
 * pas : ils arrivent quand ils sont prêts.
 */
async function Gate({ children }: { children: ReactNode }) {
  if (!(await isAdmin())) {
    return (
      <div className="rs-a-login">
        <AdminLogo className="rs-a-loginlogo" />
        <p className="rs-a-kicker mt-6">Express Gestion</p>
        <h1 className="rs-a-logintitle">Réservé à Express PB</h1>
        <p className="mt-2 leading-[1.5] text-[var(--color-fg)]">
          Vous êtes client ?{" "}
          <Link href="/mon-suivi" className="rs-a-textlink">
            Votre carte et vos demandes sont dans Mon suivi
          </Link>
          .
        </p>
        <div className="rs-a-card rs-a-pad mt-6">
          <AdminLogin />
        </div>
      </div>
    );
  }
  return <AdminShell badges={adminBadges()}>{children}</AdminShell>;
}

/** `.rs-admin` masque l'en-tête, le pied de page et la barre du bas du site. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="rs-admin">
      <Suspense fallback={<AdminLoading />}>
        <Gate>{children}</Gate>
      </Suspense>
    </div>
  );
}
