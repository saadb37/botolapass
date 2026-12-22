import { useRef, useState } from "react";
import { Button } from "./ui";
import TeamCrest from "./TeamCrest";

// Shrinks the picked image to 256px max and keeps transparency, so it stays a small data URL.
function toDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return reject(new Error("Choisis une image PNG, JPEG ou WebP."));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 256 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/png"));
    };
    img.onerror = () => reject(new Error("Image illisible."));
    img.src = url;
  });
}

/** Pick, preview and clear a club logo. `value` is a data/https URL or "". */
export default function LogoField({ name, value, onChange, disabled, required, error: fieldError }) {
  const input = useRef(null);
  const [error, setError] = useState("");

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      setError("");
      onChange(await toDataUrl(file));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold text-ink">Logo officiel{required && <span className="text-gold-400"> (obligatoire)</span>}</p>
      <div className={`flex items-center gap-4 rounded-lg border bg-field p-3 ${fieldError ? "border-red-400" : "border-line"}`}>
        <div className="grid size-16 shrink-0 place-items-center rounded-lg bg-white/5">
          <TeamCrest name={name || "-"} size={48} logo={value || undefined} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" icon="plus" onClick={() => input.current?.click()} disabled={disabled}>{value ? "Changer le logo" : "Ajouter le logo"}</Button>
          {value && <Button variant="ghost" size="sm" icon="trash" onClick={() => onChange("")} disabled={disabled}>Retirer</Button>}
        </div>
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={pick} tabIndex={-1} aria-label="Fichier du logo" />
      </div>
      <p className={`mt-1.5 text-sm ${error || fieldError ? "text-red-300" : "text-muted"}`}>{error || fieldError || "PNG avec fond transparent de préférence. Sans logo, un blason aux couleurs du club s'affiche."}</p>
    </div>
  );
}
