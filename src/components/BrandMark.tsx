export function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="sb-grad" x1="2" y1="24" x2="26" y2="4" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1E3A8A" />
            <stop offset="1" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <rect width="28" height="28" rx="7" fill="url(#sb-grad)" />
        <path
          d="M6.5 19.5V15.5C6.5 12.1863 9.18629 9.5 12.5 9.5H15.5C18.8137 9.5 21.5 12.1863 21.5 15.5V19.5"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M9.5 19.5V16C9.5 14.067 11.067 12.5 13 12.5H15C16.933 12.5 18.5 14.067 18.5 16V19.5"
          stroke="white"
          strokeOpacity="0.65"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle cx="14" cy="7" r="1.5" fill="white" />
      </svg>
      <span
        className={`font-display text-lg font-bold tracking-tight ${
          light ? 'text-white' : 'text-slate-900'
        }`}
      >
        SkillBridge AI
      </span>
    </span>
  );
}
