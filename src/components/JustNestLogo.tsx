import React from "react";

export function JustNestLogo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="12" fill="url(#justnest_espresso_grad)" />
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="11.25" stroke="rgba(243,200,155,0.55)" strokeWidth="1.5" />
      <path
        d="M9 19.5L20 10.5L31 19.5"
        stroke="#FFFDF9"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 18.5V26.5C12.5 27.6046 13.3954 28.5 14.5 28.5H25.5C26.6046 28.5 27.5 27.6046 27.5 26.5V18.5"
        stroke="#FFFDF9"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="20" cy="22" r="3.2" fill="#F3C89B" />
      <defs>
        <linearGradient id="justnest_espresso_grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#B4692E" />
          <stop offset="1" stopColor="#261B15" />
        </linearGradient>
      </defs>
    </svg>
  );
}
