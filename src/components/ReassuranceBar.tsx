import { reassurances } from "@/data/commitments";
import { Eclat } from "@/components/GlassMotif";

/**
 * Bandeau de réassurance défilant (ADR-045).
 *
 * Des arguments courts qui passent en boucle sous le premier écran. C'est le
 * dispositif de la référence, et il tient par une raison simple : on ne peut pas
 * lire une liste empilée, mais on en attrape trois ou quatre qui défilent.
 *
 * Il n'apporte que du neuf : le titre vient de dire « 0 € à avancer », et le module
 * juste au-dessus la franchise, le recalibrage et les marques.
 *
 * **Uniquement ce qui est vrai.** La liste vient de `commitments.ts`, où
 * rien n'entre sans confirmation du client.
 *
 * Accessibilité : la liste n'existe qu'**une fois** pour les lecteurs
 * d'écran ; la seconde copie, celle qui permet à la boucle d'être continue,
 * est `aria-hidden`. Sans cela, chaque argument serait annoncé deux fois.
 *
 * `prefers-reduced-motion` : le défilement s'arrête et la bande devient
 * simplement déroulable au doigt. Le contenu reste accessible — on retire
 * le mouvement, pas l'information.
 */
const ALREADY_SAID = ["zero", "franchise", "adas", "marques"];

export function ReassuranceBar() {
  const items = reassurances.filter((r) => !ALREADY_SAID.includes(r.id));
  const line = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center gap-7 pr-7"
    >
      {items.map((r) => (
        <li
          key={r.id}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[0.9375rem] font-semibold text-white"
        >
          <Eclat size={13} className="[&_*]:!stroke-white [&_circle]:!fill-white" />
          {r.short}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="rs-marquee bg-[var(--color-accent)] py-3.5">
      <div className="rs-marquee-track">
        {line(false)}
        {line(true)}
      </div>
    </div>
  );
}
