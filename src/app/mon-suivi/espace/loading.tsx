/** L'écran se dessine tout de suite, le temps de lire le dossier. */
export default function EspaceLoading() {
  return (
    <div className="rs-e-page" aria-busy="true">
      <p className="sr-only" role="status">Chargement de votre espace…</p>
      <div aria-hidden="true" className="rs-e-col">
        <span className="rs-e-skel h-10 w-48" />
        <span className="rs-e-skel mt-3 h-56 w-full" />
        <span className="rs-e-skel h-32 w-full" />
      </div>
    </div>
  );
}
