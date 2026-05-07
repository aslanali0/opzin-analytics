import React from "react";

interface IconProps {
  d: React.ReactNode;
  size?: number;
}

export const Icon: React.FC<IconProps> = ({ d, size = 16 }) => (
  <svg
    viewBox="0 0 24 24"
    className="ic"
    style={{ width: size, height: size }}
  >
    {d}
  </svg>
);

export const I = {
  home: (
    <Icon
      d={
        <>
          <path d="M3 11l9-8 9 8" />
          <path d="M5 10v10h14V10" />
        </>
      }
    />
  ),
  chart: (
    <Icon
      d={
        <>
          <path d="M4 20V8" />
          <path d="M10 20V4" />
          <path d="M16 20v-8" />
          <path d="M22 20H2" />
        </>
      }
    />
  ),
  list: (
    <Icon
      d={
        <>
          <path d="M8 6h13" />
          <path d="M8 12h13" />
          <path d="M8 18h13" />
          <circle cx="3.5" cy="6" r="1" />
          <circle cx="3.5" cy="12" r="1" />
          <circle cx="3.5" cy="18" r="1" />
        </>
      }
    />
  ),
  users: (
    <Icon
      d={
        <>
          <circle cx="9" cy="8" r="3.5" />
          <path d="M2.5 20c0-3.3 2.9-6 6.5-6s6.5 2.7 6.5 6" />
          <circle cx="17" cy="9" r="2.5" />
          <path d="M22 19c0-2.6-2-4.5-5-4.5" />
        </>
      }
    />
  ),
  shield: (
    <Icon d={<path d="M12 3l8 4v6c0 5-3.5 7.5-8 8-4.5-.5-8-3-8-8V7z" />} />
  ),
  settings: (
    <Icon
      d={
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
        </>
      }
    />
  ),
  search: (
    <Icon
      d={
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </>
      }
    />
  ),
  plus: (
    <Icon
      d={
        <>
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </>
      }
    />
  ),
  close: (
    <Icon
      d={
        <>
          <path d="M6 6l12 12" />
          <path d="M18 6L6 18" />
        </>
      }
    />
  ),
  arrowUp: (
    <Icon
      d={
        <>
          <path d="M12 19V5" />
          <path d="M5 12l7-7 7 7" />
        </>
      }
    />
  ),
  arrowDown: (
    <Icon
      d={
        <>
          <path d="M12 5v14" />
          <path d="M19 12l-7 7-7-7" />
        </>
      }
    />
  ),
  arrowRight: (
    <Icon
      d={
        <>
          <path d="M5 12h14" />
          <path d="M12 5l7 7-7 7" />
        </>
      }
    />
  ),
  arrowLeft: (
    <Icon
      d={
        <>
          <path d="M19 12H5" />
          <path d="M12 19l-7-7 7-7" />
        </>
      }
    />
  ),
  external: (
    <Icon
      d={
        <>
          <path d="M14 4h6v6" />
          <path d="M10 14L20 4" />
          <path d="M20 14v6H4V4h6" />
        </>
      }
    />
  ),
  bell: (
    <Icon
      d={
        <>
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 7 3 7H3s3 0 3-7z" />
          <path d="M10 21a2 2 0 0 0 4 0" />
        </>
      }
    />
  ),
  download: (
    <Icon
      d={
        <>
          <path d="M12 3v12" />
          <path d="M7 10l5 5 5-5" />
          <path d="M5 21h14" />
        </>
      }
    />
  ),
  check: <Icon d={<path d="M4 12l5 5L20 6" />} />,
  edit: (
    <Icon
      d={
        <>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4z" />
        </>
      }
    />
  ),
  trash: (
    <Icon
      d={
        <>
          <path d="M3 6h18" />
          <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <path d="M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" />
        </>
      }
    />
  ),
  tag: (
    <Icon
      d={
        <>
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
          <circle cx="7" cy="7" r="1.5" />
        </>
      }
    />
  ),
  menu: (
    <Icon
      d={
        <>
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </>
      }
    />
  ),
  box: (
    <Icon
      d={
        <>
          <path d="M21 8V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8" />
          <path d="M23 3H1v5h22V3z" />
          <path d="M10 12h4" />
        </>
      }
    />
  ),
};
