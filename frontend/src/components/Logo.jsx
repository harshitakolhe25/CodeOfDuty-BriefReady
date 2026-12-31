export default function Logo({ variant = 'dark', size = 'md', showTagline = false }) {
  const iconSizes = { sm: 28, md: 34, lg: 40 };
  const px = iconSizes[size] || 34;

  const textColor = variant === 'light' ? 'text-white' : 'text-navy-900';
  const accentColor = variant === 'light' ? 'text-brand-200' : 'text-brand-600';
  const taglineColor = variant === 'light' ? 'text-slate-300' : 'text-slate-500';
  const bgFill = variant === 'light' ? '#1E293B' : '#0B132B';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={px}
        height={px}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="9" fill={bgFill} />
        <rect x="0.5" y="0.5" width="35" height="35" rx="8.5" stroke="rgba(255,255,255,0.12)" />
        {/* Evidence lines linked to verification nodes */}
        <path d="M9 12H19.5" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M9 18H26.5" stroke="#CBD5E1" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M9 24H16.5" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" />
        <circle cx="24.5" cy="12" r="3.4" fill="#2563EB" />
        <circle cx="22.5" cy="24" r="3" fill="#7C3AED" />
        <path d="M24.5 15.4V21" stroke="#60A5FA" strokeWidth="1.4" strokeDasharray="1.8 1.8" />
      </svg>
      <div className="leading-none">
        <div
          className={`font-display font-extrabold tracking-tight ${
            size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-base' : 'text-lg'
          } ${textColor}`}
        >
          Brief<span className={accentColor}>Ready</span>
        </div>
        {showTagline && (
          <div className={`mt-1 text-[10px] font-medium tracking-wide uppercase ${taglineColor}`}>
            Clear Briefs, Zero Guesswork
          </div>
        )}
      </div>
    </div>
  );
}
