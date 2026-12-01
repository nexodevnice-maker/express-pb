import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Carte de fidélité",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * L'adresse imprimée dans le QR des cartes et dans les anciens e-mails. Elle ne
 * change pas : elle renvoie vers le panel d'administration (ADR-079).
 */
async function Go({ searchParams }: { searchParams: SearchParams }): Promise<null> {
  const sp = await searchParams;
  const card = sp.c;
  redirect(
    typeof card === "string" && card
      ? `/administration/sso/carte?c=${encodeURIComponent(card)}`
      : "/administration/sso",
  );
}

export default function ScanPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={null}>
      <Go searchParams={searchParams} />
    </Suspense>
  );
}
