import type { Metadata } from "next";
import { DiagonalRule } from "@/components/Ui";
import { areasSentence, business, isProvided } from "@/config/business";

export const metadata: Metadata = {
  title: "Mentions légales",
  description:
    "Éditeur du site, hébergeur, et utilisation des données transmises via le formulaire de demande.",
  robots: { index: false, follow: true },
};

const { legal } = business;

/* Une information non fournie s'affiche « À remplir », en ambre : le manque se voit. */
function Line({ label, value }: { label: string; value: string }) {
  const missing = !isProvided(value);
  return (
    <div className="flex flex-col gap-0.5 border-b border-[var(--color-border)] py-3 sm:flex-row sm:gap-6">
      <dt className="w-64 shrink-0 font-semibold text-[var(--color-fg-strong)]">
        {label}
      </dt>
      <dd className={missing ? "font-semibold text-[var(--color-warning-fg)]" : "text-[var(--color-fg)]"}>{missing ? "À remplir" : value}</dd>
    </div>
  );
}

export default function MentionsLegalesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <h1 className="text-[2rem] font-bold leading-tight text-[var(--color-fg-strong)] sm:text-[2.5rem]">
        Mentions légales
      </h1>
      <DiagonalRule className="mt-4 w-20" />

      <h2 className="mt-10 text-[1.3rem] font-bold text-[var(--color-fg-strong)]">
        Éditeur du site
      </h2>
      <dl className="mt-4">
        <Line label="Nom commercial" value={business.name} />
        <Line label="Raison sociale" value={legal.legalName} />
        <Line label="Forme juridique" value={legal.legalForm} />
        <Line label="Capital social" value={legal.shareCapital} />
        <Line label="Immatriculation" value={legal.rcs} />
        <Line label="SIRET" value={legal.siret} />
        <Line label="TVA" value={legal.vatNumber} />
        <Line label="Adresse du siège" value={legal.addressStreet} />
        <Line label="Code postal" value={legal.addressPostalCode} />
        <Line label="Ville" value={legal.addressCity} />
        <Line label="Téléphone" value={business.phone.display} />
        <Line label="E-mail" value={business.publicEmail} />
        <Line label="Directeur de la publication" value={legal.publicationManager} />
        <Line label="Artisanat" value={legal.craftRegister} />
        <Line label="Assurance professionnelle" value={legal.insurancePro} />
        <Line label="Médiateur de la consommation" value={legal.consumerMediator} />
        <Line label="Zone d'intervention" value={areasSentence} />
      </dl>

      <h2 className="mt-12 text-[1.3rem] font-bold text-[var(--color-fg-strong)]">
        Hébergeur
      </h2>
      <dl className="mt-4">
        <Line label="Hébergeur" value="Vercel Inc." />
        <Line
          label="Adresse"
          value="440 N Barranca Ave #4133, Covina, CA 91723, États-Unis"
        />
        <Line label="Site" value="vercel.com" />
      </dl>

      <h2 className="mt-12 text-[1.3rem] font-bold text-[var(--color-fg-strong)]">
        Réalisation
      </h2>
      <p className="mt-3 leading-relaxed text-[var(--color-muted)]">
        Site conçu et réalisé par nexoDeveloppement. La marque Express PB et son
        logo appartiennent à Express PB.
      </p>

      <h2
        id="donnees"
        className="mt-12 scroll-mt-28 text-[1.3rem] font-bold text-[var(--color-fg-strong)]"
      >
        Vos données
      </h2>
      <div className="mt-3 space-y-4 leading-relaxed text-[var(--color-muted)]">
        <p>
          <strong className="text-[var(--color-fg-strong)]">
            Ce que nous collectons.
          </strong>{" "}
          Uniquement ce que vous saisissez dans le formulaire de demande :
          véhicule, nature du dégât, situation d&apos;assurance, nom, téléphone,
          e-mail, adresse d&apos;intervention, et si vous le souhaitez
          l&apos;e-mail d&apos;un parrain et un message. Rien
          d&apos;autre, et aucun champ qui ne servirait pas à traiter votre
          demande.
        </p>
        <p>
          <strong className="text-[var(--color-fg-strong)]">Pourquoi.</strong>{" "}
          Pour vous recontacter au sujet de cette demande et préparer
          l&apos;intervention. Pas de prospection, pas de revente, pas de
          transmission à des tiers en dehors de ce qui est nécessaire à
          l&apos;envoi du message, et de l&apos;exception ci-dessous.
        </p>
        <p>
          <strong className="text-[var(--color-fg-strong)]">
            Hors de notre zone.
          </strong>{" "}
          Si votre ville n&apos;est pas desservie et que vous remplissez le
          formulaire prévu, votre demande et vos coordonnées sont transmises à un
          réparateur partenaire, uniquement avec votre accord, pour qu&apos;il vous
          recontacte.
        </p>
        <p>
          <strong className="text-[var(--color-fg-strong)]">Par où.</strong> Les
          demandes sont transmises par e-mail via le prestataire Resend, et le
          site est hébergé par Vercel. Les avis sont conservés sur l&apos;espace
          de stockage Vercel situé à Paris.
        </p>
        {/* Ajouté avec « Mon suivi » (ADR-068) : les demandes sont désormais
            enregistrées, et plus seulement envoyées par e-mail. */}
        <p>
          <strong className="text-[var(--color-fg-strong)]">Mon suivi.</strong>{" "}
          Pour que vous puissiez suivre votre demande en ligne, elle est aussi
          enregistrée sur ce même espace de stockage, avec son avancement et
          le mode de versement que vous choisissez pour vos avantages. Votre
          adresse e-mail n&apos;y sert qu&apos;à vous envoyer un code de
          connexion à usage unique. Si vous indiquez l&apos;adresse d&apos;un
          parrain, elle est enregistrée pour lui verser son parrainage.
        </p>
        {/* ADR-092 : le client corrige lui-même ses coordonnées. */}
        <p>
          <strong className="text-[var(--color-fg-strong)]">Vos coordonnées.</strong>{" "}
          Depuis votre espace, vous corrigez votre nom, votre téléphone et votre
          adresse : vos demandes en cours les reprennent, et Express PB en est
          prévenu pour vous joindre au bon endroit. Pour changer d&apos;adresse
          e-mail, un code est envoyé à la nouvelle adresse ; une fois ce code
          saisi, l&apos;ancienne est prévenue et n&apos;ouvre plus votre espace.
        </p>
        <p>
          <strong className="text-[var(--color-fg-strong)]">Votre RIB.</strong>{" "}
          Si vous choisissez le virement, votre IBAN et le nom du titulaire sont
          enregistrés chiffrés sur ce même espace de stockage, uniquement pour
          vous verser vos gains. Seul Express PB peut les afficher. Ils sont
          effacés une fois vos virements faits, et vous pouvez les retirer à tout
          moment depuis votre espace.
        </p>
        <p>
          <strong className="text-[var(--color-fg-strong)]">
            Parrainage par lien.
          </strong>{" "}
          Si vous créez un code de parrainage, le nom de votre espace
          s&apos;affiche pour les personnes qui ouvrent votre lien. Si vous vous
          inscrivez avec le lien d&apos;un proche, nous enregistrons votre nom et
          votre adresse e-mail. Ce proche voit votre nom et l&apos;état de votre
          parrainage, jamais le détail de votre demande.
        </p>
        <p>
          <strong className="text-[var(--color-fg-strong)]">
            Carte de fidélité.
          </strong>{" "}
          Votre carte enregistre les clients que vous nous avez amenés, avec leur
          nom, et les récompenses que vous avez demandées. Son QR code ne contient
          aucune donnée lisible : seul Express PB peut l&apos;utiliser pour ajouter
          des points.
        </p>
        <p>
          <strong className="text-[var(--color-fg-strong)]">
            Combien de temps.
          </strong>{" "}
          Vos données sont conservées le temps nécessaire au traitement de
          votre demande, puis à la relation qui peut en découler. Passé ce
          délai, elles sont supprimées.
        </p>
        <p>
          <strong className="text-[var(--color-fg-strong)]">Vos droits.</strong>{" "}
          Vous pouvez demander l&apos;accès, la rectification ou la suppression
          de vos données en appelant le{" "}
          <span className="tnum font-semibold">{business.phone.display}</span>.
        </p>
        <p>
          <strong className="text-[var(--color-fg-strong)]">Avis clients.</strong>{" "}
          Si vous déposez un avis, nous recevons votre note, votre texte, votre
          prénom, l&apos;initiale de votre nom et, si vous l&apos;indiquez,
          votre ville. Avec votre accord, ils sont publiés après relecture par
          Express PB, qui écarte seulement les propos injurieux, publicitaires ou
          hors sujet et les données personnelles. Aucun avis n&apos;est écarté
          en raison de sa note. Les avis s&apos;affichent du plus récent au plus
          ancien. Vous pouvez demander le retrait de votre avis à tout moment.
        </p>
        <p>
          <strong className="text-[var(--color-fg-strong)]">Mesure d&apos;audience.</strong>{" "}
          Ce site utilise une mesure d&apos;audience sans cookie (Vercel Web
          Analytics) : aucun traceur publicitaire, aucun profilage, donc aucune
          bannière de consentement à cliquer. Les seuls cookies sont ceux qui
          gardent votre connexion à Mon suivi. Le petit cookie en bas de l&apos;écran, ou « Gérer les
          cookies » en pied de page, les liste tous et permet de couper la
          mesure d&apos;audience.
        </p>
      </div>

      <h2 className="mt-12 text-[1.3rem] font-bold text-[var(--color-fg-strong)]">
        Images
      </h2>
      <div className="mt-3 space-y-4 leading-relaxed text-[var(--color-muted)]">
        <p>
          Les photographies présentées sur ce site ont une valeur
          d&apos;illustration : elles ne documentent pas une intervention
          précise. Elles seront remplacées par des clichés de nos propres
          interventions.
        </p>
      </div>
    </div>
  );
}
