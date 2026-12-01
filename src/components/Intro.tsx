import { IntroStage } from "@/components/IntroStage";

/**
 * Intro : de nuit, vue du siège conducteur, l'impact sur le pare-brise
 * (ADR-108, qui remplace le dessin et les essuie-glaces d'ADR-043 et 046).
 *
 * Le récit, en à peu près cinq secondes :
 *  1. la route de la Côte défile ; « Touchez le pare-brise » ;
 *  2. le visiteur touche — ou, au bout de 2 s, un gravillon arrive tout seul ;
 *  3. le verre se fend depuis le point touché, au ralenti, éclats en l'air ;
 *  4. tout se rembobine : la fissure se résorbe vers son point de départ,
 *     remplie de lumière bleue — la résine —, les éclats reviennent ;
 *  5. le logo se pose, la caméra traverse le pare-brise, on entre dans le
 *     blanc du site, et le logo va se ranger dans l'en-tête.
 *
 * Les garde-fous d'ADR-043 restent, parce qu'un site dont tout l'objet est la
 * prise de rendez-vous ne peut pas se permettre de faire attendre :
 *  - **une seule fois par session**, décidé **avant la première peinture** ;
 *  - **« Passer »** visible tout du long, et n'importe quelle touche coupe ;
 *  - **c'est le script qui fait partir l'intro**, pas une animation : une
 *    animation est gelée dans un onglet d'arrière-plan, un `setTimeout` non ;
 *  - **pas d'intro du tout** si « réduire les animations » est demandé, si
 *    l'appareil annonce 2 Go de mémoire ou moins, sans WebGL 2, en mode
 *    économie de données, ou sans JavaScript.
 */

/**
 * Le pilote de l'intro, exécuté à l'analyse du document, avant que le voile
 * juste en dessous soit même lu (voir `layout.tsx`). Il ne touche à aucun
 * élément : tout passe par `data-intro` sur `<html>` (ADR-043, ADR-099).
 *
 *  - `vue` : escamotée (déjà vue, page exclue, ou appareil écarté) ;
 *  - `off` : en train de partir (fondu de 300 ms), puis `vue`.
 *
 * Trois sorties :
 *  - `__rsIntroOff()`, appelé par la scène à la fin de son récit ;
 *  - à 3,5 s, si la scène n'a pas encore produit sa première image
 *    (`__rsIntroReady`) : réseau lent, bibliothèque bloquée, WebGL refusé ;
 *  - un filet de sécurité : 11,5 s après l'ouverture, **réarmé à 8,5 s
 *    quand la scène est prête** (`__rsIntroArm`) — compté depuis l'ouverture
 *    seulement, il couperait le récit en plein milieu sur un téléphone lent.
 *
 * `?intro` dans l'adresse rejoue l'intro même déjà vue, pour la montrer à
 * quelqu'un ; les délais de sécurité y sont élargis. Les autres garde-fous
 * (réduire les animations, WebGL, mémoire) restent.
 *
 * **Sur la première page de la visite, quelle qu'elle soit** (ADR-119, qui
 * élargit ADR-110 : accueil, article, ville, prestation, rendez-vous…), une
 * seule fois ; ensuite on navigue sans la revoir. **Jamais dans Express Gestion**
 * (`/administration`), qui est un outil. **Et à la première ouverture de
 * l'espace client** de la session (ADR-113, sa propre mémoire :
 * `rs-intro-espace` ; vue là, elle ne se rejoue pas sur le site).
 *
 * **Espace client sur téléphone : à chaque ouverture, quoi qu'il arrive**
 * (ADR-117, `data-intro-espace`). Le compte se charge sous l'écran fissuré, et
 * l'intro l'attend avant de traverser le pare-brise. Mémoire, économie de
 * données : sans effet là. Sans WebGL 2, avec « réduire les animations », si
 * la scène échoue ou n'est pas prête à 3,5 s, l'image fixe de l'écran
 * fissuré prend sa place (`data-intro-affiche`) jusqu'à ce que le compte soit
 * là. Les délais de sécurité y sont plus longs (19 s, puis 15 s une fois la
 * scène prête).
 *
 * Avant ADR-119, les pages où l'on arrive depuis Google (conseils, villes,
 * prestations) s'ouvraient tout de suite, sans charger la scène : choix de
 * l'utilisateur de la jouer partout, en sachant que Google les mesure un peu
 * plus lentes. « Passer l'intro » reste visible tout du long.
 *
 * **Jamais pour un visiteur venu d'un moteur de recherche** (ADR-121, choix de
 * l'utilisateur le 2026-11-09 après mesure : LCP 5,3 s sur téléphone, pour un
 * budget de 2,5 s). Quand l'adresse d'où l'on vient (`document.referrer`) est
 * celle de Google, Bing, DuckDuckGo, Qwant, Ecosia, Yahoo, Brave Search,
 * Startpage, Yandex, Baidu ou Lilo, la page s'ouvre tout de suite et la scène
 * n'est pas téléchargée. L'intro est alors notée comme vue pour la session :
 * elle ne surgit pas à la page suivante. Les robots de ces moteurs reçoivent
 * la même chose que leurs visiteurs : pas d'intro. Toutes les autres arrivées
 * la gardent (lien direct, QR code, réseaux sociaux, flyer), comme `?intro`
 * et l'espace client.
 */
export const INTRO_SCRIPT = `(function(){var h=document.documentElement,k="rs-intro-vue",st="",dp=h.getAttribute("data-dpl-id");
function mark(){h.classList.add("rs-js");if(st)h.dataset.intro=st;if(dp&&!h.getAttribute("data-dpl-id"))h.setAttribute("data-dpl-id",dp)}
window.__rsMark=mark;window.__rsErr=[];
window.addEventListener("error",function(e){if(window.__rsErr.length<3)window.__rsErr.push(String(e&&e.message||"").slice(0,160))});
mark();
var p=location.pathname,n=navigator,mm=window.matchMedia,q=/[?&]intro(=|&|$)/.test(location.search);window.__rsIntroReplay=q;
var E=p==="/mon-suivi/espace"||p.indexOf("/mon-suivi/espace/")===0;if(E)k="rs-intro-espace";
var M=E&&!!mm&&mm("(max-width: 767.98px)").matches;
if(p.indexOf("/administration")===0){st="vue";mark();return}
var rf=document.referrer||"",hs="";try{hs=rf?new URL(rf).hostname:""}catch(_){}
if(!E&&!q&&(/(^|[.])(google|bing|duckduckgo|qwant|ecosia|yahoo|startpage|yandex|baidu|lilo)[.]/.test(hs)||hs==="search.brave.com"||rf.indexOf("android-app://com.google.android.googlequicksearchbox")===0||/googlebot|bingbot|yandexbot|baiduspider|duckduckbot|applebot|slurp|google-inspectiontool|googleother/i.test(n.userAgent))){try{sessionStorage.setItem(k,"1")}catch(_){}st="vue";mark();return}
var lite=(mm&&mm("(prefers-reduced-motion: reduce)").matches)||!window.WebGL2RenderingContext;
if(M){h.setAttribute("data-intro-espace","");if(lite)h.setAttribute("data-intro-affiche","")}
else{if(lite||(n.deviceMemory&&n.deviceMemory<=2)||(n.connection&&n.connection.saveData)){st="vue";mark();return}
try{if(!q&&sessionStorage.getItem(k)){st="vue";mark();return}}catch(_){}}
try{sessionStorage.setItem(k,"1");if(E)sessionStorage.setItem("rs-intro-vue","1")}catch(_){}
var t,r;function off(){if(st)return;clearTimeout(t);clearTimeout(r);st="off";mark();setTimeout(function(){st="vue";mark()},340)}
window.__rsIntroOff=off;
function late(){if(!M)return off();h.setAttribute("data-intro-affiche","");if(window.__rsIntroAffiche)window.__rsIntroAffiche()}
window.__rsIntroArm=function(){clearTimeout(t);clearTimeout(r);t=setTimeout(off,q?60000:M?15000:8500)};
t=setTimeout(off,q?60000:M?19000:11500);
r=setTimeout(function(){if(!window.__rsIntroReady)late()},q?20000:3500);
document.addEventListener("click",function(ev){var x=ev.target;if(!st&&x&&x.closest&&x.closest(".rs-intro-skip"))off()},true);
window.addEventListener("keydown",off,{once:true})})();`;

export function Intro() {
  return (
    <div id="rs-intro" className="rs-intro">
      <IntroStage />
    </div>
  );
}
