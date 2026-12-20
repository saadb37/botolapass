export default function ZelligePattern({ className = "", opacity = 0.06 }) {
  const style = { opacity };
  return (
    <svg aria-hidden="true" className={`pointer-events-none absolute inset-0 w-full h-full ${className}`} style={style}>
      <defs>
        <pattern id="zellige" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="var(--color-gold-500)" strokeWidth="0.8">
            <path d="M40 0 L60 20 L40 40 L20 20 Z" />
            <path d="M0 40 L20 20 L40 40 L20 60 Z" />
            <path d="M40 40 L60 20 L80 40 L60 60 Z" />
            <path d="M40 40 L60 60 L40 80 L20 60 Z" />
            <circle cx="40" cy="40" r="6" />
            <path d="M40 0 L40 14 M40 66 L40 80 M0 40 L14 40 M66 40 L80 40" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#zellige)" />
    </svg>
  );
}
