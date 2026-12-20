import logoImg from "../../assets/logo-mark.png";

export function LogoMark({ className = "h-10 w-10" }) {
  return (
    <img
      src={logoImg}
      alt="BotolaPass"
      className={`${className} rounded-full object-cover ring-1 ring-gold-500/40`}
    />
  );
}

export default function Logo({ showText = true, className = "", markClassName = "h-10 w-10" }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <LogoMark className={markClassName} />
      {showText && (
        <span className="font-display font-extrabold italic text-xl tracking-tight leading-none">
          <span className="text-white">Botola</span>
          <span className="text-gold-gradient">Pass</span>
        </span>
      )}
    </span>
  );
}
