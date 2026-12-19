export default function Loader({ text = "Chargement..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4 text-muted">
      <div className="h-10 w-10 rounded-full border-2 border-night-700 border-t-gold-500 animate-spin" aria-hidden="true" />
      <p className="text-sm">{text}</p>
    </div>
  );
}
