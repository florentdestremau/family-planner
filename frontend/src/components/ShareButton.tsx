import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { shareOrCopy, type SharePayload } from "../share";
import { CopyButton } from "./ui";

interface Props {
  payload: SharePayload;
  label?: string;
  /** Icône seule dans la barre du haut ; le libellé reste visible sur grand écran. */
  compact?: boolean;
}

/** Bouton de partage : feuille native du système, sinon fenêtre avec le lien à copier. */
export default function ShareButton({ payload, label = "Partager", compact = false }: Props) {
  const [manual, setManual] = useState(false);

  async function start() {
    if ((await shareOrCopy(payload)) === "manual") setManual(true);
  }

  return (
    <>
      <button
        type="button"
        className={compact ? "share-btn share-btn-compact" : "btn btn-small share-btn"}
        onClick={() => void start()}
        title={label}
        aria-label={label}
      >
        <ShareIcon />
        <span className="share-label">{label}</span>
      </button>
      {manual && <ShareDialog payload={payload} onClose={() => setManual(false)} />}
    </>
  );
}

function ShareIcon() {
  return (
    <svg className="share-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z" />
    </svg>
  );
}

/** Repli quand le navigateur ne propose pas de feuille de partage : le lien, prêt à copier. */
function ShareDialog({ payload, onClose }: { payload: SharePayload; onClose: () => void }) {
  const link = useRef<HTMLInputElement>(null);
  // Le lien prend le focus (et se sélectionne) : Échap ferme la fenêtre, la copie est immédiate.
  useEffect(() => {
    link.current?.select();
  }, []);
  // Hors de la barre du haut (sticky, flou) qui piégerait la fenêtre dans son empilement.
  return createPortal(
    <div
      className="share-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div className="card share-dialog" role="dialog" aria-modal="true" aria-label="Partager le séjour">
        <h2>Partager le séjour</h2>
        <p className="muted">Envoyez ce lien par SMS, WhatsApp ou e-mail. Chacun choisira son prénom en arrivant.</p>
        <label className="share-field">
          Lien du séjour
          <input ref={link} readOnly value={payload.url} onFocus={(e) => e.currentTarget.select()} />
        </label>
        <div className="share-dialog-actions">
          <CopyButton text={payload.url} label="Copier le lien" />
          <button type="button" className="btn" onClick={onClose}>
            Fermer
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
