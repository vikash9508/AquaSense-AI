export default function WaterDropletIllustration() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80 lg:h-[22rem] lg:w-[22rem]"
    >
      {/* Concentric water ripples */}
      <div className="animate-ripple absolute h-44 w-44 rounded-full border border-aqua-teal/35 lg:h-52 lg:w-52" />
      <div className="animate-ripple-delay absolute h-44 w-44 rounded-full border border-aqua-cyan/30 lg:h-52 lg:w-52" />
      <div className="animate-ripple-delay-2 absolute h-44 w-44 rounded-full border border-aqua-teal/25 lg:h-52 lg:w-52" />

      {/* Subtle backdrop aura */}
      <div className="absolute h-52 w-52 rounded-full bg-gradient-to-tr from-aqua-teal/15 via-aqua-cyan/10 to-transparent blur-2xl lg:h-64 lg:w-64" />

      {/* Floating droplet SVG */}
      <svg
        viewBox="0 0 220 220"
        fill="none"
        className="animate-float-slow relative z-10 h-56 w-56 sm:h-64 sm:w-64 lg:h-72 lg:w-72"
      >
        <defs>
          <linearGradient
            id="heroDropFill"
            x1="60"
            y1="30"
            x2="160"
            y2="190"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient
            id="heroDropStroke"
            x1="65"
            y1="30"
            x2="155"
            y2="188"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#14B8A6" />
          </linearGradient>
        </defs>

        {/* Outer calibration ring */}
        <circle
          cx="110"
          cy="118"
          r="84"
          stroke="#94A3B8"
          strokeOpacity="0.16"
          strokeDasharray="4 6"
          strokeWidth="1.25"
        />

        {/* Water droplet body */}
        <path
          d="M110 26C110 26 56 87 56 126C56 155.823 80.1766 180 110 180C139.823 180 164 155.823 164 126C164 87 110 26 110 26Z"
          fill="url(#heroDropFill)"
          stroke="url(#heroDropStroke)"
          strokeWidth="2.5"
        />

        {/* Internal wave contour */}
        <path
          d="M66 132C78 123 93 123 110 132C127 141 142 141 154 132"
          stroke="#38BDF8"
          strokeOpacity="0.55"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M72 146C86 154 100 156 113 153C128 150 139 144 148 139"
          stroke="#14B8A6"
          strokeOpacity="0.7"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Highlight curve */}
        <path
          d="M84 94C77 107 74 119 75 130"
          stroke="#F1F5F9"
          strokeOpacity="0.45"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Calibration sensor nodes */}
        <circle cx="110" cy="34" r="3.5" fill="#38BDF8" />
        <circle cx="182" cy="118" r="3.5" fill="#14B8A6" />
        <circle cx="38" cy="118" r="3.5" fill="#38BDF8" fillOpacity="0.75" />
      </svg>
    </div>
  );
}
