export default function CampusLogo({ size = 44, light = false, wordmark = true, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        aria-hidden="true"
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className="shrink-0"
      >
        <rect width="48" height="48" rx="15" fill="url(#campusoau-mark)" />
        <path
          d="M24 6.5c-7.15 0-12.1 5.32-12.1 11.83C11.9 26.4 24 41.5 24 41.5S36.1 26.4 36.1 18.33C36.1 11.82 31.15 6.5 24 6.5Z"
          fill="white"
        />
        <circle cx="24" cy="18.2" r="8.2" fill="#6D28D9" />
        <path d="M18 20.3h12M19.7 20.3v-2a4.3 4.3 0 0 1 8.6 0v2" stroke="#FACC15" strokeWidth="1.5" strokeLinecap="round" />
        <path d="m18.7 19.7 12.5-5.2-5.5 12.4-2.05-5.05-4.95-2.15Z" fill="white" />
        <defs>
          <linearGradient id="campusoau-mark" x1="4" y1="3" x2="43" y2="47" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7C3AED" />
            <stop offset="1" stopColor="#4C1D95" />
          </linearGradient>
        </defs>
      </svg>
      {wordmark && (
        <span className={`text-lg font-extrabold tracking-tight ${light ? "text-white" : "text-[#110D24]"}`}>
          Campus<span className={light ? "text-[#FACC15]" : "text-[#6D28D9]"}>OAU</span>
        </span>
      )}
    </span>
  );
}
