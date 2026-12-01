/** S'affiche dès le toucher, le temps que les données arrivent (ADR-081). */
export default function AdminLoading() {
  return (
    <div role="status" aria-label="Chargement" className="rs-a-skel">
      <span className="rs-a-skelline" style={{ width: "7rem", height: "0.75rem" }} />
      <span className="rs-a-skelline" style={{ width: "13rem", height: "2.5rem" }} />
      <span className="rs-a-skelblock" style={{ height: "6.5rem" }} />
      <span className="rs-a-skelblock" style={{ height: "14rem" }} />
    </div>
  );
}
