interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * Pasumai Thozhil Brand Emblem:
 * Sculpted twin emerald paddy leaves cradling a golden seed core before a luminous sunrise arc,
 * set on a deep forest-green rounded crest.
 */
export function BrandLogo({ size = 36, className = '' }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pt-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14532D" />
          <stop offset="100%" stopColor="#072415" />
        </linearGradient>
        <linearGradient id="pt-sun" x1="32" y1="12" x2="32" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#C8963E" />
        </linearGradient>
        <linearGradient id="pt-leaf-l" x1="14" y1="46" x2="31" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#15803D" />
          <stop offset="100%" stopColor="#4ADE80" />
        </linearGradient>
        <linearGradient id="pt-leaf-r" x1="50" y1="46" x2="33" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#16A34A" />
          <stop offset="100%" stopColor="#86EFAC" />
        </linearGradient>
      </defs>

      {/* Deep Forest Crest */}
      <rect width="64" height="64" rx="18" fill="url(#pt-bg)" />
      {/* Subtle Golden Inner Ring */}
      <circle cx="32" cy="32" r="24" stroke="#E7C57C" strokeOpacity="0.32" strokeWidth="1.5" />

      {/* Rising Sun Disc */}
      <circle cx="32" cy="28" r="11" fill="url(#pt-sun)" fillOpacity="0.92" />

      {/* Horizon Terrace Waves */}
      <path
        d="M12 46C20 41 44 41 52 46"
        stroke="#86EFAC"
        strokeOpacity="0.5"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M18 51C25 47.5 39 47.5 46 51"
        stroke="#E7C57C"
        strokeOpacity="0.65"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Sculpted Left Paddy Leaf */}
      <path
        d="M32 46C20 45 14 35 15 22C24 23 31 31 32 46Z"
        fill="url(#pt-leaf-l)"
      />
      <path
        d="M31.5 45C25 38 20.5 31 16.5 24"
        stroke="#ECFDF5"
        strokeOpacity="0.7"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Sculpted Right Paddy Leaf */}
      <path
        d="M32 46C44 45 50 35 49 22C40 23 33 31 32 46Z"
        fill="url(#pt-leaf-r)"
      />
      <path
        d="M32.5 45C39 38 43.5 31 47.5 24"
        stroke="#ECFDF5"
        strokeOpacity="0.7"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Central Golden Seed Drop */}
      <path
        d="M32 16C28.5 21 28.5 26 32 30C35.5 26 35.5 21 32 16Z"
        fill="#FFFBEB"
      />
      <circle cx="32" cy="43" r="3.2" fill="#FDE68A" />
    </svg>
  );
}
