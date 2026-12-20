import { AlertTriangle, RefreshCcw } from "lucide-react";
import Card from "../ui/Card";
import Button from "../ui/Button";

export default function ErrorState({ message = "Une erreur est survenue.", onRetry }) {
  return (
    <Card className="p-8 text-center border-danger/30 bg-danger/5">
      <div className="mx-auto h-14 w-14 rounded-2xl bg-danger/10 border border-danger/30 flex items-center justify-center text-danger mb-4">
        <AlertTriangle size={26} />
      </div>
      <h3 className="font-display font-bold italic text-xl text-white">Erreur</h3>
      <p className="text-muted mt-2 max-w-md mx-auto break-words">{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-6" onClick={onRetry}>
          <RefreshCcw size={16} /> Réessayer
        </Button>
      )}
    </Card>
  );
}
