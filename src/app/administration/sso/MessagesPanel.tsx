import { business } from "@/config/business";
import { intlPhone, mailLink, preparedMessages, smsLink, whatsappLink, type Prepared } from "@/data/admin-messages";
import { siteUrl } from "@/lib/email/layout";
import type { Demande } from "@/lib/suivi-store";

/** Le lien d'avis : la fiche Google dès qu'elle existe, sinon la page du site (ADR-085, ADR-088). */
const reviewHref = (d: Demande) => business.googleReviewUrl ?? `${siteUrl()}/mon-suivi/espace/avis?d=${d.id}`;

/** Les boutons d'envoi d'un message : WhatsApp, SMS, e-mail, selon ce que le dossier permet. */
export function SendButtons({ d, m, small = false }: { d: Demande; m: Prepared; small?: boolean }) {
  const phone = intlPhone(d.phone);
  const size = small ? " rs-a-btn--small" : "";
  return (
    <div className="rs-a-msgch">
      {phone && (
        <a href={whatsappLink(phone, m.text)} target="_blank" rel="noopener noreferrer" className={`rs-a-btn rs-a-btn--wa${size}`}>
          WhatsApp
        </a>
      )}
      {phone && (
        <a href={smsLink(phone, m.text)} className={`rs-a-btn rs-a-btn--ghost${size}`}>
          SMS
        </a>
      )}
      {d.email && (
        <a href={mailLink(d.email, m.subject, m.text)} className={`rs-a-btn rs-a-btn--ghost${size}`}>
          E-mail
        </a>
      )}
    </div>
  );
}

/** Un seul message, en ligne : « En route » ou « Rappel » dans la tournée. */
export function QuickMessage({ d, id, now }: { d: Demande; id: string; now: number }) {
  const m = preparedMessages(d, now, reviewHref(d)).find((x) => x.id === id);
  if (!m) return null;
  return (
    <div className="rs-a-qmsg">
      <span className="rs-a-qlabel">{m.label}</span>
      <SendButtons d={d} m={m} small />
    </div>
  );
}

/**
 * Les messages prêts à l'envoi (ADR-104) : un toucher ouvre l'appli du
 * téléphone, le texte déjà écrit. On relit, on envoie. Rien ne part tout seul.
 */
export function MessagesPanel({ d, now }: { d: Demande; now: number }) {
  const list = preparedMessages(d, now, reviewHref(d));
  if (!list.length) return null;
  return (
    <section className="rs-a-card rs-a-pad" id="messages">
      <h2 className="rs-a-stitle">Messages prêts</h2>
      <p className="rs-a-hint">Un toucher ouvre WhatsApp, les SMS ou l&apos;e-mail, le texte déjà écrit : relisez, envoyez.</p>
      <ul className="rs-a-msgs">
        {list.map((m) => (
          <li key={m.id} className="rs-a-msg">
            <div className="rs-a-msghead">
              <b>{m.label}</b>
              <span>{m.hint}</span>
            </div>
            <p className="rs-a-msgtext">{m.text}</p>
            <SendButtons d={d} m={m} small />
          </li>
        ))}
      </ul>
    </section>
  );
}
