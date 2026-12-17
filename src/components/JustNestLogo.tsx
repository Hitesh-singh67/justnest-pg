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
      <rect width="40" height="40" rx="12" fill="url(#justnest_grad)" />
      {/* Architectural roof + protective nest arc */}
      <path
        d="M9 19.5L20 10.5L31 19.5"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 18.5V26.5C12.5 27.6046 13.3954 28.5 14.5 28.5H25.5C26.6046 28.5 27.5 27.6046 27.5 26.5V18.5"
        stroke="#FFFFFF"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      {/* Warm nest dot / window */}
      <circle cx="20" cy="22" r="3.2" fill="#F4A261" />
      <defs>
        <linearGradient id="justnest_grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0D9488" />
          <stop offset="1" stopColor="#0B3B38" />
        </linearGradient>
      </defs>
    </svg>
  );
}
