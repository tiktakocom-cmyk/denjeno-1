import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

/** 24px line icon on a shared grid: 1.75 stroke, round joins. Decorative by default. */
function Line({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const ArrowLeft = (p: IconProps) => (
  <Line {...p}>
    <path d="M19 12H5" />
    <path d="m11 6-6 6 6 6" />
  </Line>
);
export const ArrowUp = (p: IconProps) => (
  <Line {...p}>
    <path d="M12 19V5" />
    <path d="m6 11 6-6 6 6" />
  </Line>
);
export const ChevronDown = (p: IconProps) => (
  <Line {...p}>
    <path d="m6 9 6 6 6-6" />
  </Line>
);
export const Close = (p: IconProps) => (
  <Line {...p}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </Line>
);
export const Menu = (p: IconProps) => (
  <Line {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Line>
);
export const Check = (p: IconProps) => (
  <Line {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Line>
);
export const Plus = (p: IconProps) => (
  <Line {...p}>
    <path d="M12 5v14M5 12h14" />
  </Line>
);
export const Minus = (p: IconProps) => (
  <Line {...p}>
    <path d="M5 12h14" />
  </Line>
);
export const Phone = (p: IconProps) => (
  <Line {...p}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </Line>
);
export const Mail = (p: IconProps) => (
  <Line {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7 8 6 8-6" />
  </Line>
);
export const MapPin = (p: IconProps) => (
  <Line {...p}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
    <circle cx="12" cy="10" r="3" />
  </Line>
);
export const Clock = (p: IconProps) => (
  <Line {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Line>
);
export const Send = (p: IconProps) => (
  <Line {...p}>
    <path d="M22 2 11 13" />
    <path d="M22 2 15 22l-4-9-9-4 20-7z" />
  </Line>
);
export const Ruler = (p: IconProps) => (
  <Line {...p}>
    <rect x="2.5" y="8" width="19" height="8" rx="1.5" />
    <path d="M6.5 8v3M10.5 8v4M14.5 8v3M18.5 8v4" />
  </Line>
);
export const Eye = (p: IconProps) => (
  <Line {...p}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </Line>
);
export const Target = (p: IconProps) => (
  <Line {...p}>
    <circle cx="12" cy="12" r="7" />
    <circle cx="12" cy="12" r="2.5" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
  </Line>
);
export const FileText = (p: IconProps) => (
  <Line {...p}>
    <path d="M6 3h8l4 4v14H6z" />
    <path d="M14 3v4h4M9 12h6M9 16h6" />
  </Line>
);
export const Star = (p: IconProps) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true" focusable="false" {...p}>
    <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

/* Trust-strip icons — same drawings as the live site. */
export const Award = (p: IconProps) => (
  <Line strokeWidth={1.6} {...p}>
    <path d="M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM8 14l-2 7 6-3 6 3-2-7" />
  </Line>
);
export const Workshop = (p: IconProps) => (
  <Line strokeWidth={1.6} {...p}>
    <path d="M3 21h18M7 21v-4h9v4M9 17l-2-6 5-6 5 2m0 0 2-3m-2 3 3 3M7 11l6 3" />
  </Line>
);
export const Invoice = (p: IconProps) => (
  <Line strokeWidth={1.6} {...p}>
    <path d="M5 3h13v16H5zM8 7h7m-7 4h7M3 6v15h13" />
  </Line>
);
export const ShieldCheck = (p: IconProps) => (
  <Line strokeWidth={1.6} {...p}>
    <path d="M12 3l7 3v5c0 4-3 8-7 10-4-2-7-6-7-10V6l7-3Zm-3 9 2 2 4-4" />
  </Line>
);

/* Messenger marks — same artwork and brand colours as the live site. */
export const WhatsApp = ({ monochrome, ...p }: IconProps & { monochrome?: boolean }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" {...p}>
    <circle cx="12" cy="12" r="11" fill={monochrome ? "currentColor" : "#25D366"} />
    <path
      fill={monochrome ? "#142820" : "#ffffff"}
      d="M16.95 14.37c-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.14-.61.14-.18.27-.7.88-.86 1.06-.16.18-.32.2-.59.07-.27-.14-1.14-.42-2.18-1.35-.81-.72-1.35-1.61-1.51-1.88-.16-.27-.02-.42.12-.55.12-.12.27-.32.41-.48.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.48-.07-.14-.61-1.47-.84-2.01-.22-.53-.45-.46-.61-.47h-.52c-.18 0-.48.07-.73.34-.25.27-.95.93-.95 2.27s.98 2.63 1.11 2.81c.14.18 1.92 2.93 4.65 4.11.65.28 1.16.45 1.55.57.65.21 1.24.18 1.71.11.52-.08 1.6-.65 1.82-1.29.23-.63.23-1.18.16-1.29-.07-.11-.25-.18-.52-.32z"
    />
  </svg>
);
export const Telegram = ({ monochrome, ...p }: IconProps & { monochrome?: boolean }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" {...p}>
    <circle cx="12" cy="12" r="11" fill={monochrome ? "currentColor" : "#229ED9"} />
    <path
      fill={monochrome ? "#142820" : "#ffffff"}
      d="M17.2 7.6 15.1 17.5c-.16.7-.57.87-1.16.54l-3.2-2.36-1.54 1.48c-.17.17-.31.31-.64.31l.23-3.26 5.93-5.36c.26-.23-.06-.36-.4-.13L6.99 13.3l-3.16-.99c-.69-.21-.7-.69.14-1.02l12.35-4.76c.57-.21 1.07.14.88 1.07z"
    />
  </svg>
);
export const Bale = ({ monochrome, ...p }: IconProps & { monochrome?: boolean }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" {...p}>
    <path
      fill={monochrome ? "currentColor" : "#13B5A2"}
      d="M12 2C6.48 2 2 6.03 2 11c0 2.53 1.15 4.82 3 6.46V21l3.64-1.82c1.05.33 2.18.51 3.36.51 5.52 0 10-4.03 10-9S17.52 2 12 2z"
    />
    <path
      fill="none"
      stroke={monochrome ? "#142820" : "#ffffff"}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8.2 11.4 10.8 14l5.2-5.2"
    />
  </svg>
);

/** Denjeno mark — the site's own favicon artwork. */
export const LogoMark = (p: IconProps) => (
  <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false" {...p}>
    <rect x="2.5" y="2.5" width="59" height="59" rx="14" fill="#FAF7F2" stroke="#DED4C3" />
    <path
      fill="#1E3A2F"
      fillRule="evenodd"
      d="M15 13H32C43.598 13 52 21.402 52 32C52 42.598 43.598 51 32 51H15V13ZM25.5 22.5V41.5H31.5C37.575 41.5 41.5 37.575 41.5 32C41.5 26.425 37.575 22.5 31.5 22.5H25.5Z"
    />
    <circle cx="33" cy="32" r="5.2" fill="#A8874E" />
  </svg>
);
