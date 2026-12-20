import { Inbox } from "lucide-react";
import Card from "../ui/Card";
import Button from "../ui/Button";

export default function EmptyState({ title = "Aucun résultat", description, actionLabel, onAction, icon: Icon = Inbox }) {
  return (
    <Card className="p-10 text-center">
      <div className="mx-auto h-14 w-14 rounded-2xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-400 mb-4">
        <Icon size={26} />
      </div>
      <h3 className="font-display font-bold italic text-xl text-white">{title}</h3>
      {description && <p className="text-muted mt-2 max-w-md mx-auto">{description}</p>}
      {actionLabel && onAction && (
        <Button variant="secondary" className="mt-6" onClick={onAction}>{actionLabel}</Button>
      )}
    </Card>
  );
}
