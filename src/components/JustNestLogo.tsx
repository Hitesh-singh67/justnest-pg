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
      <rect width="40" height="40" rx="12" fill="url(#justnest_luxury_grad)" />
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="11.25" stroke="rgba(232,184,109,0.45)" strokeWidth="1.5" />
      <path
        d="M9 19.5L20 10.5L31 19.5"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 18.5V26.5C12.5 27.6046 13.3954 28.5 14.5 28.5H25.5C26.6046 28.5 27.5 27.6046 27.5 26.5V18.5"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="20" cy="22" r="3.2" fill="#E8B86D" />
      <defs>
        <linearGradient id="justnest_luxury_grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0D7A70" />
          <stop offset="1" stopColor="#062825" />
        </linearGradient>
      </defs>
    </svg>
  );
}
