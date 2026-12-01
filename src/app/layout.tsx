import type { Metadata, Viewport } from "next";
import { Source_Sans_3 } from "next/font/google";
import localFont from "next/font/local";
import { AudienceGate } from "@/components/AudienceGate";
import { CookieCorner } from "@/components/CookieCorner";
import "./globals.css";
import { Intro, INTRO_SCRIPT } from "@/components/Intro";
import { ScrollReset } from "@/components/ScrollReset";
import { Reveal } from "@/components/Reveal";
import { JsMark } from "@/components/JsMark";
import { FreshVersion } from "@/components/FreshVersion";
import { PromoBar } from "@/components/PromoBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BottomNav } from "@/components/BottomNav";
import { MirrorHeader } from "@/components/MirrorHeader";
import { MobileTopBand } from "@/components/MobileTopBand";
import {
  areasIn,
  business,
  isLegallyPublishable,
} from "@/config/business";
import { siteUrl } from "@/config/site";
import { JsonLd } from "@/components/JsonLd";
import { localBusinessSchema } from "@/lib/seo";

/**
 * Deux familles depuis ADR-055 : Source Sans 3 pour lire, Saira pour les
 * titres et les montants. Auto-hébergées par next/font, `display: swap` pour
 * ne pas bloquer le rendu.
 */
const appSans = Source_Sans_3({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-app-sans",
});

/* Saira allégée (ADR-111, `src/app/fonts/README.md`). Les titres du site
   sont tous élargis à 112 %, la voix « tableau de bord » retenue par
   l'utilisateur le 2026-10-30. La police d'origine contenait toutes les
   largeurs de 50 à 125 % et pesait 99 Ko, préchargés sur chaque page. Ici,
   la largeur 112 % seule pèse 39 Ko, avec un dessin identique. */
const appDisplay = localFont({
  src: "./fonts/saira-112-latin.woff2",
  weight: "400 800",
  display: "swap",
  variable: "--font-app-display",
  declarations: [{ prop: "font-stretch", value: "112%" }],
});

/* Les largeurs 100 à 112 %, pour ce qui garde Saira à sa largeur normale :
   Express Gestion, l'espace client, la consigne de l'intro (`--font-display-full`).
   Jamais préchargée : seules les pages qui l'emploient la téléchargent. */
const appDisplayFull = localFont({
  src: "./fonts/saira-100-112-latin.woff2",
  weight: "400 800",
  display: "swap",
  preload: false,
  variable: "--font-app-display-full",
  declarations: [{ prop: "font-stretch", value: "100% 112%" }],
});

export const metadata: Metadata = {
  /* Sans base, les URL d images de partage restent relatives et aucun reseau
     ne sait les resoudre. Elle suit le domaine : NEXT_PUBLIC_SITE_URL en
     production, l URL du deploiement en preview. */
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${business.name} — pare-brise à domicile ${business.mainCity.at}`,
    template: `%s — ${business.name}`,
  },
  /* ≤ 155 caractères : au-delà, Google coupe (ADR-088). */
  description: `Pare-brise réparé ou remplacé chez vous ${areasIn}. Réglé par votre assurance bris de glace.`,
  applicationName: business.name,
  /* Safari ne transforme plus de lui-même numéros, adresses et dates en liens
     (ADR-099) : il modifiait la page avant que React ne la reprenne, ce qui
     la faisait reconstruire. Les liens d'appel du site sont déjà de vrais
     liens `tel:`. */
  formatDetection: { telephone: false, address: false, email: false, date: false },
  /* Posé sur l'écran d'accueil, le site s'ouvre sans la barre du navigateur (ADR-085). */
  appleWebApp: { capable: true, title: business.name, statusBarStyle: "default" },
  /**
   * Tant que les mentions légales sont incomplètes (SIRET, raison sociale,
   * adresse, responsable de publication), le site est consultable mais
   * **non indexable**. L'indexation s'active d'elle-même dès que
   * `business.legal` est renseigné dans src/config/business.ts.
   */
  robots: isLegallyPublishable()
    ? {
        index: true,
        follow: true,
        /* Grande vignette et extrait complet autorisés dans les résultats (ADR-088). */
        googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
      }
    : { index: false, follow: false },
  // Aucune offre commerciale dans le title ni la description (ADR-011).
  openGraph: {
    title: `${business.name} — pare-brise à domicile ${business.mainCity.at}`,
    description: `Intervention à domicile ${areasIn}.`,
    locale: "fr_FR",
    type: "website",
    siteName: business.name,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    /* `suppressHydrationWarning` : le pilote de l'intro pose `data-intro`
       sur <html> avant l'hydratation (ADR-043). React ne l'a pas rendu, il
       le signalerait — c'est voulu, et c'est le seul attribut concerné. */
    <html
      lang="fr"
      className={`${appSans.variable} ${appDisplay.variable} ${appDisplayFull.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh antialiased">
        {/* Script brut, et non `next/script` : en production, une stratégie
            `beforeInteractive` est mise en file (`self.__next_s`) et exécutée
            par le runtime Next, donc bien après la première peinture — une
            intro déjà vue clignoterait. Posé ici, il s'exécute à l'analyse du
            document, avant que le voile juste en dessous soit même lu
            (ADR-043). Premier enfant de <body> : en enfant de <html>, ce
            serait du HTML invalide. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        {/* En tête de <body> : peinte tout de suite, avant le reste. */}
        <Intro />
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--color-accent)] focus:px-4 focus:py-2 focus:text-white"
        >
          Aller au contenu
        </a>
        <ScrollReset />
        {/* Repose les marques de <html> si React a dû reconstruire la page (ADR-099). */}
        <JsMark />
        {/* Les apparitions, un seul moteur pour tout le site (ADR-096, ADR-097). */}
        <Reveal />
        {/* Un onglet resté ouvert se met à jour après une mise en ligne (ADR-097). */}
        <FreshVersion />
        {/* Le rétroviseur flotte au-dessus de tout, sur mobile (ADR-053). */}
        <MirrorHeader />
        <MobileTopBand />
        <PromoBar />
        <Header />
        {/* La réserve pour la barre du bas est portée par le pied de page,
            pas par `main` : sinon elle s'intercale en bande vide entre la
            dernière section et le pied de page. */}
        <main id="contenu">
          {children}
        </main>
        <Footer />
        <BottomNav />
        {/* L'entreprise, déclarée une fois pour tout le site (ADR-087). */}
        <JsonLd data={localBusinessSchema()} />
        {/* Le petit cookie et sa gestion (ADR-103) ; la mesure d'audience suit le choix. */}
        <CookieCorner />
        <AudienceGate />
      </body>
    </html>
  );
}
