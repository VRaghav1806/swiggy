export default function BrandMark({ className = 'w-9 h-9' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bs-brand-grad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FC8019" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#bs-brand-grad)" />
      {/* Swiggy-inspired teardrop campus pin */}
      <path
        d="M32 12C22.61 12 15 19.61 15 29c0 10.67 12.23 21.84 15.63 24.71a2.13 2.13 0 0 0 2.74 0C36.77 50.84 49 39.67 49 29c0-9.39-7.61-17-17-17z"
        fill="#FFFFFF"
      />
      {/* Break-window clock dial & hand inside pin */}
      <circle cx="32" cy="28.5" r="8.5" fill="#EA580C" />
      <path
        d="M32 24v4.75l3.25 2"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
