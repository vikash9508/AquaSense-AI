export default function AquaLogo({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient
          id="aquaLogoGrad"
          x1="8"
          y1="6"
          x2="32"
          y2="35"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#14B8A6" />
        </linearGradient>
      </defs>
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="11"
        fill="#0D1B2A"
        stroke="url(#aquaLogoGrad)"
        strokeOpacity="0.4"
        strokeWidth="1.5"
      />
      <path
        d="M20 7.5C20 7.5 10.5 18.6 10.5 25.1C10.5 30.3467 14.7533 34.6 20 34.6C25.2467 34.6 29.5 30.3467 29.5 25.1C29.5 18.6 20 7.5 20 7.5Z"
        fill="url(#aquaLogoGrad)"
        fillOpacity="0.18"
        stroke="url(#aquaLogoGrad)"
        strokeWidth="2.2"
      />
      <path
        d="M15 25.5C16.5 27.6 18.3 28.8 20.3 28.8C22.3 28.8 24 27.7 25.2 25.8"
        stroke="#F1F5F9"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
