import { cn } from "@/lib/utils";

/**
 * CrazyFisher mark — v2
 * Hellspawn-meets-Splinter-Cell: skull silhouette with trifocal night-vision goggles
 * forming the iconic three glowing eyes, fanged underbite, fish-skeleton tag below.
 * Pure SVG. Reads at 24px (favicon) and at 240px (hero).
 */
export function Logo({
  className,
  glow = false,
  size = 96,
}: {
  className?: string;
  glow?: boolean;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(glow && "animate-glow", className)}
      aria-label="CrazyFisher logo"
      role="img"
    >
      <defs>
        <radialGradient id="cf-eye" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#eaffd8" />
          <stop offset="35%" stopColor="#39FF14" />
          <stop offset="100%" stopColor="#0a4a02" />
        </radialGradient>
        <filter id="cf-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>

      {/* Skull silhouette — gnarled, asymmetric, hellspawn proportions */}
      <path
        d="M100 16c-32 0-58 22-60 52-1 18 5 33 16 44l2 18c0 4 3 6 7 6h8l2-10c5 1 9 1 14 1l1 12c0 3 2 5 5 5h10c3 0 5-2 5-5l1-12c5 0 9 0 14-1l2 10h8c4 0 7-2 7-6l2-18c11-11 17-26 16-44-2-30-28-52-60-52z"
        fill="#0a0a0a"
        stroke="#39FF14"
        strokeWidth="2.6"
      />

      {/* Trifocal goggle bridge — connects the three lenses */}
      <path
        d="M58 70 Q100 58 142 70"
        fill="none"
        stroke="#1a1a1a"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M58 70 Q100 58 142 70"
        fill="none"
        stroke="#39FF14"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.6"
      />

      {/* Three trifocal lenses — outer rings */}
      <circle cx="74" cy="76" r="13" fill="#0a0a0a" stroke="#2a2a2a" strokeWidth="2.5" />
      <circle cx="100" cy="68" r="13" fill="#0a0a0a" stroke="#2a2a2a" strokeWidth="2.5" />
      <circle cx="126" cy="76" r="13" fill="#0a0a0a" stroke="#2a2a2a" strokeWidth="2.5" />

      {/* Glowing inner lenses */}
      <circle cx="74" cy="76" r="8" fill="url(#cf-eye)" filter="url(#cf-glow)" />
      <circle cx="100" cy="68" r="8" fill="url(#cf-eye)" filter="url(#cf-glow)" />
      <circle cx="126" cy="76" r="8" fill="url(#cf-eye)" filter="url(#cf-glow)" />

      {/* Lens hot-spot reflections */}
      <circle cx="71" cy="73" r="2" fill="#eaffd8" />
      <circle cx="97" cy="65" r="2" fill="#eaffd8" />
      <circle cx="123" cy="73" r="2" fill="#eaffd8" />

      {/* Strap anchor on the right side */}
      <rect x="142" y="68" width="6" height="10" fill="#1a1a1a" stroke="#39FF14" strokeWidth="1" />

      {/* Cheek hollow shadow */}
      <path d="M82 102 Q100 110 118 102" fill="none" stroke="#39FF14" strokeWidth="1" opacity="0.4" />

      {/* Snarling fanged maw — bone yellow */}
      <path
        d="M70 118 L130 118 L132 132 L128 138 L122 134 L118 140 L112 134 L108 142 L100 136 L92 142 L88 134 L82 140 L78 134 L72 138 L68 132 Z"
        fill="#0a0a0a"
        stroke="#39FF14"
        strokeWidth="2"
      />
      {/* Teeth row — yellowed bone */}
      <g fill="#E8E257" stroke="#0a0a0a" strokeWidth="0.8">
        <path d="M76 120 L80 120 L82 128 L78 130 Z" />
        <path d="M84 120 L88 120 L90 132 L86 134 Z" />
        <path d="M92 120 L96 120 L97 128 L93 130 Z" />
        <path d="M100 120 L104 120 L105 134 L101 136 Z" />
        <path d="M108 120 L112 120 L113 128 L109 130 Z" />
        <path d="M116 120 L120 120 L122 132 L118 134 Z" />
        <path d="M124 120 L128 120 L126 128 L122 130 Z" />
      </g>
      {/* Two prominent fangs */}
      <path d="M84 120 L88 120 L90 138 L86 140 Z" fill="#E8E257" stroke="#0a0a0a" strokeWidth="0.8" />
      <path d="M116 120 L120 120 L122 138 L118 140 Z" fill="#E8E257" stroke="#0a0a0a" strokeWidth="0.8" />

      {/* Fish-skeleton tag underneath — the signature */}
      <g stroke="#39FF14" strokeWidth="1.8" fill="none" strokeLinecap="round">
        <line x1="62" y1="170" x2="138" y2="170" />
        <line x1="72" y1="164" x2="72" y2="176" />
        <line x1="84" y1="162" x2="84" y2="178" />
        <line x1="96" y1="160" x2="96" y2="180" />
        <line x1="108" y1="160" x2="108" y2="180" />
        <line x1="120" y1="162" x2="120" y2="178" />
        <line x1="130" y1="164" x2="130" y2="176" />
        <path d="M138 170l12-7 -3 7 3 7z" fill="#0a0a0a" />
        <circle cx="60" cy="170" r="2.2" fill="#39FF14" />
      </g>
    </svg>
  );
}
