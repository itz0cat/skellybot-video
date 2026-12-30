import React from "react";

interface SkellyLogoProps {
  size?: number;
  style?: React.CSSProperties;
}

/**
 * Clean inline SkellyBot icon derived from www/logo.svg (metadata stripped).
 */
export const SkellyLogo: React.FC<SkellyLogoProps> = ({ size = 40, style }) => {
  const idSuffix = React.useId().replace(/:/g, "");
  const bgId = `sk-bg-${idSuffix}`;
  const boneId = `sk-bone-${idSuffix}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      style={{ display: "block", flex: "none", ...style }}
      aria-label="SkellyBot"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8db4ff" />
          <stop offset="0.5" stopColor="#6495ed" />
          <stop offset="1" stopColor="#3a66c9" />
        </linearGradient>
        <linearGradient id={boneId} gradientUnits="userSpaceOnUse" x1="0" y1="88" x2="0" y2="442">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dce7ff" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill={`url(#${bgId})`} />
      <g fill="#24468f" opacity="0.4" transform="translate(0 14)">
        <path d="M106 230C106 143 173 88 256 88s150 55 150 142v52c0 30-20 50-52 52v10c0 18-14 30-32 30H190c-18 0-32-12-32-30v-10c-32-2-52-22-52-52z" />
        <path d="M178 360h36v52a18 18 0 0 1-36 0zM238 360h36v64a18 18 0 0 1-36 0zM298 360h36v52a18 18 0 0 1-36 0z" />
      </g>
      <g fill={`url(#${boneId})`}>
        <path d="M106 230C106 143 173 88 256 88s150 55 150 142v52c0 30-20 50-52 52v10c0 18-14 30-32 30H190c-18 0-32-12-32-30v-10c-32-2-52-22-52-52z" />
        <path d="M178 360h36v52a18 18 0 0 1-36 0zM238 360h36v64a18 18 0 0 1-36 0zM298 360h36v52a18 18 0 0 1-36 0z" />
      </g>
      <g fill="#0c1220">
        <rect x="150" y="197" width="82" height="92" rx="38" />
        <rect x="280" y="197" width="82" height="92" rx="38" />
      </g>
      <g fill="#6495ed">
        <circle cx="198" cy="236" r="17" />
        <circle cx="314" cy="236" r="17" />
      </g>
      <path d="M256 291l17 27q3 8-6 8h-22q-9 0-6-8z" fill="#0c1220" />
    </svg>
  );
};
