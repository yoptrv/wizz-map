const paths = {
  home: "m2 10 10-8 10 8M5 8v12a1 1 0 0 0 1 1h4v-7h4v7h4a1 1 0 0 0 1-1V8",
  scan: "M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M3 12h18",
  camera: "M2 8a2 2 0 0 1 2-2h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Zm14 5a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM18.5 9h.01",
  close: "m6 6 12 12M18 6 6 18",
  chevron: "m6 9 6 6 6-6",
  calendar: "M7 2v4m10-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4.5 21v-1a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5v1",
  lock: "M7 10V7a5 5 0 1 1 10 0v3M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm6 5v2",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  logout: "M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M9 12h12m-5-5 5 5-5 5",
  photo: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm-2 14 5-5 4 4 5-6 4 4M10 8a1.5 1.5 0 1 0-3 0 1.5 1.5 0 1 0 3 0Z",
  upload: "M12 16V3m-5 5 5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4",
  history: "M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l3 2",
  activity: "M2 12h5l3-9 4 18 3-9h5",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 0-6 0 3 3 0 1 0 6 0Z",
  navigate: "m3 11 18-8-8 18-2-8-8-2Z",
  copy: "M9 9h12v12H9zM15 6V3H3v12h3",
  share: "M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm14-7a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm0 14a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 11l8-5m-8 7 8 5",
  bookmark: "M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5-7 5Z",
  edit: "m4 16 12-12a2.8 2.8 0 0 1 4 4L8 20l-5 1 1-5Zm10-10 4 4M13 21h8",
  trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9v.25",
  check: "m4 12 5 5L20 6",
};

export type IconName = keyof typeof paths;

export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
