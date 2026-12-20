import { Clock, Sun, RefreshCcw } from "lucide-react";
import Card from "../ui/Card";
import { useCountdown } from "./useCountdown";
import { formatDateFr } from "../../utils/format";

export default function QrPanel({ qr, qrError, qrLoading, onFetch, availableAt, onUnlock }) {
  const countdown = useCountdown(availableAt, onUnlock);
  const locked = !!countdown && countdown !== "00:00:00";

  return (
    <Card className="p-5 sm:p-6 flex flex-col items-center">
      <h3 className="font-display font-bold italic text-lg text-white mb-4 self-start">QR code d&apos;entrée</h3>

      {locked && (
        <div className="text-center w-full">
          <div className="mx-auto h-36 w-36 rounded-2xl bg-night-900 border border-night-700 flex items-center justify-center mb-4">
            <Clock size={42} className="text-gold-500/50" />
          </div>
          <p className="text-sm text-white">Votre QR code sera disponible dans</p>
          <p className="font-mono text-2xl sm:text-3xl text-gold-gradient font-bold mt-2">{countdown}</p>
          <p className="text-xs text-muted mt-3">Disponible à partir de {formatDateFr(availableAt)}</p>
          <p className="text-xs text-muted mt-1">Le serveur vérifie aussi cette règle.</p>
        </div>
      )}

      {!locked && qrLoading && <div className="h-48 w-48 rounded-xl bg-night-700/50 animate-pulse" />}
      {!locked && qrError && (
        <div className="text-center">
          <p className="text-sm text-danger mb-3">{qrError}</p>
          <button onClick={onFetch} className="inline-flex items-center gap-2 text-sm text-gold-400 hover:text-gold-300"><RefreshCcw size={15} /> Réessayer</button>
        </div>
      )}
      {!locked && qr && (
        <div className="text-center">
          <div className="bg-white p-4 rounded-xl inline-block shadow-[0_0_40px_rgba(212,169,79,0.15)]">
            <img src={qr.qrDataUrl} alt="QR code du billet à présenter à l'entrée" className="w-44 h-44 sm:w-52 sm:h-52" />
          </div>
          <p className="mt-4 text-sm text-white inline-flex items-center gap-2"><Sun size={16} className="text-gold-400" /> Augmentez la luminosité de votre écran</p>
          <p className="mt-2 text-xs text-muted">Présentez ce QR à la porte indiquée sur votre billet.</p>
        </div>
      )}
    </Card>
  );
}
