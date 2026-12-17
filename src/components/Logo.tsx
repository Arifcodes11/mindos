export default function Logo({ size = 36 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="mindos-logo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6d4bd8" />
            <stop offset=".6" stopColor="#b04bd8" />
            <stop offset="1" stopColor="#e8a13a" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="15" fill="#130f20" />
        <circle cx="20" cy="42" r="5" fill="url(#mindos-logo)" />
        <circle cx="32" cy="20" r="6" fill="url(#mindos-logo)" />
        <circle cx="46" cy="38" r="5" fill="url(#mindos-logo)" />
        <path
          d="M20 42 L32 20 L46 38 M20 42 L46 38"
          stroke="url(#mindos-logo)"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-display text-[22px] font-semibold tracking-tight">
        Mind<span className="grad-text">OS</span>
      </span>
    </span>
  );
}
