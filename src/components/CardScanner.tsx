"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/Actions";

/** La bibliothèque de lecture n'est chargée qu'au moment de lire un QR. */
const loadReader = () => import("jsqr").then((m) => m.default);

/**
 * Lire la carte d'un client (ADR-078) : par la caméra, ou depuis une image reçue
 * (capture d'écran envoyée par le client). Tout se passe dans le navigateur :
 * aucune image n'est envoyée au serveur.
 */
export function CardScanner() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const [filming, setFilming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const stop = () => {
    stopRef.current?.();
    stopRef.current = null;
    setFilming(false);
  };

  useEffect(() => () => stopRef.current?.(), []);

  /** Seule une carte Express PB ouvre une page : on n'ouvre jamais un lien inconnu. */
  const open = (text: string): boolean => {
    const card = text.match(/\/mon-suivi\/scan\?c=([\w.%-]+)/)?.[1];
    if (!card) {
      setError("Ce QR code n'est pas une carte Express PB.");
      return false;
    }
    stop();
    setError("");
    router.push(`/administration/sso/carte?c=${card}`);
    return true;
  };

  const startCamera = async () => {
    setError("");
    setBusy(true);
    let stream: MediaStream | undefined;
    try {
      const jsQR = await loadReader();
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      const video = videoRef.current;
      if (!video) throw new Error("video");
      /* Visible avant de démarrer : Safari ne joue pas une vidéo masquée. */
      setFilming(true);
      video.srcObject = stream;
      await video.play();
      const tracks = stream.getTracks();

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const timer = window.setInterval(() => {
        if (!ctx || !video.videoWidth) return;
        const scale = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight));
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const found = jsQR(data, width, height, { inversionAttempts: "dontInvert" });
        if (found?.data) open(found.data);
      }, 200);

      stopRef.current = () => {
        window.clearInterval(timer);
        tracks.forEach((t) => t.stop());
        video.srcObject = null;
      };
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      setFilming(false);
      setError("La caméra n'est pas accessible. Autorisez-la dans le navigateur, ou déposez une image du QR code.");
    } finally {
      setBusy(false);
    }
  };

  const readFile = async (file: File | undefined) => {
    if (!file) return;
    stop();
    setError("");
    setBusy(true);
    try {
      const jsQR = await loadReader();
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("canvas");
      const longest = Math.max(bitmap.width, bitmap.height);
      /* Une capture entière d'iPhone comme un QR recadré : plusieurs tailles. */
      for (const target of [2400, 1200, 600]) {
        const scale = Math.min(1, target / longest);
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const found = jsQR(data, width, height);
        if (found?.data) {
          open(found.data);
          return;
        }
      }
      setError("Aucun QR code trouvé sur cette image. Essayez une image plus nette ou recadrée.");
    } catch {
      setError("Cette image ne peut pas être lue. Essayez une capture d'écran en PNG ou JPEG.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className={filming ? "relative overflow-hidden rounded-[1rem] bg-black" : "hidden"}>
        <video ref={videoRef} playsInline muted className="block aspect-square w-full object-cover" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-[14%] rounded-[1rem] border-[3px] border-white/85" />
      </div>

      {filming ? (
        <button type="button" onClick={stop} className={buttonClass("secondary", "mt-3 min-h-[52px] w-full")}>
          Arrêter la caméra
        </button>
      ) : (
        <button
          type="button"
          onClick={startCamera}
          disabled={busy}
          className={buttonClass("primary", "min-h-[56px] w-full disabled:opacity-60")}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 7V5a2 2 0 0 1 2-2h2" />
            <path d="M17 3h2a2 2 0 0 1 2 2v2" />
            <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
            <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
            <path d="M7 12h10" />
          </svg>
          {busy ? "Un instant…" : "Scanner avec la caméra"}
        </button>
      )}

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          readFile(e.dataTransfer.files[0]);
        }}
        className={`rs-press mt-3 flex min-h-[92px] cursor-pointer flex-col items-center justify-center rounded-[1rem] border-2 border-dashed px-4 py-3 text-center has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--color-accent)] ${
          dragging
            ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]"
            : "border-[var(--color-border-strong)] bg-[var(--color-bg)]"
        }`}
      >
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            readFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <span className="font-semibold text-[var(--color-fg-strong)]">Déposer une image du QR code</span>
        <span className="mt-0.5 text-[0.9375rem] text-[var(--color-muted)]">
          Par exemple la capture envoyée par le client
        </span>
      </label>

      {error && (
        <p role="alert" className="mt-3 font-medium text-[var(--color-error)]">
          {error}
        </p>
      )}
    </div>
  );
}
