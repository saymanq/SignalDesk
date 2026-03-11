export function RadarSignal() {
  return (
    <div className="relative h-48 w-48 sm:h-56 sm:w-56">
      <div className="signal-grid absolute inset-0 rounded-full border border-white/10" />
      <svg
        viewBox="0 0 240 240"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="signal-glow" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="rgba(74,226,200,0.45)" />
            <stop offset="70%" stopColor="rgba(74,226,200,0.08)" />
            <stop offset="100%" stopColor="rgba(74,226,200,0)" />
          </radialGradient>
        </defs>
        <circle cx="120" cy="120" r="112" fill="url(#signal-glow)" />
        <circle cx="120" cy="120" r="96" fill="none" stroke="rgba(255,255,255,0.12)" />
        <circle cx="120" cy="120" r="66" fill="none" stroke="rgba(255,255,255,0.09)" />
        <circle cx="120" cy="120" r="36" fill="none" stroke="rgba(255,255,255,0.08)" />
        <line x1="120" y1="16" x2="120" y2="224" stroke="rgba(255,255,255,0.08)" />
        <line x1="16" y1="120" x2="224" y2="120" stroke="rgba(255,255,255,0.08)" />
        <path
          className="signal-sweep"
          d="M120 120 L214 74 A106 106 0 0 1 166 210 Z"
          fill="rgba(74,226,200,0.18)"
        />
        <circle cx="168" cy="90" r="5" fill="#4ae2c8" />
        <circle cx="85" cy="155" r="4" fill="#fbbf24" />
        <circle cx="145" cy="174" r="6" fill="#fb7185" />
      </svg>
    </div>
  );
}
