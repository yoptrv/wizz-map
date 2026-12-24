// A schematic route, independent of the user's location and any map service.
export function RouteIllustration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 440 514"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full"
    >
      <defs>
        <pattern id="blocks" width="142" height="110" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
          <rect width="142" height="110" fill="#e5edf2" />
          <path fill="#dce6ed" d="M7 8h36v38H7zM96 61h38v41H96zM54 7h31v18H54z" />
          <path stroke="#FFFFFF" strokeWidth="5" fill="none" d="M0 0H142V110H0ZM0 54H142M48 0V110M91 0V110M48 30H91" />
        </pattern>
        <pattern id="district" width="95" height="124" patternUnits="userSpaceOnUse" patternTransform="rotate(26)">
          <rect width="95" height="124" fill="#e0eaf0" />
          <path fill="none" stroke="#FFFFFF" strokeWidth="5" d="M0 0H95V124H0ZM0 39H95M0 77H95M51 0V77M30 77V124" />
        </pattern>
        <path id="arteries" d="M-20 90 75 183 160 217 309 372 470 451M-25 348 91 310 160 217 243 111 265-20M-10 482 127 437 223 324 475 242M-20 12 243 111 470 37M309 372 248 575M374-20 461 240M-15 236 109 199 96 152 310 82" />
        <path id="route" d="M89 321 161 298 147 253 236 224 250 267 328 242" />
      </defs>
      <rect width="440" height="560" fill="url(#blocks)" />
      <path fill="url(#district)" d="M0 0H259L243 111 160 217 75 183 0 110ZM440 436 309 372 248 560H440Z" />
      <path fill="#bfe1d0" d="M0 110 75 183 0 207ZM264 105 365 72 389 146 334 164 325 135 279 150ZM0 485 85 457 128 560H0ZM348 394 388 313 440 337V437Z" />
      <path fill="none" stroke="#f3f9fb" strokeWidth="4" d="M277 105 327 115 359 75M335 161 327 115 381 130M0 534 49 508 85 457M49 508 110 518M380 405 406 365 440 382" />
      <path fill="none" stroke="#b0dcf4" strokeWidth="39" d="M-30 20C117 30 79 129 181 153S229 267 205 326 174 402 208 467 113 534 130 610" />
      <g fill="none" strokeLinejoin="round">
        <use href="#arteries" stroke="#d2dee7" strokeWidth="14" />
        <use href="#arteries" stroke="#FFFFFF" strokeWidth="11" />
        <use href="#route" stroke="#FFFFFF" strokeWidth="13" />
        <use href="#route" stroke="#0369A1" strokeWidth="7" />
      </g>
      <circle cx="89" cy="321" r="24" fill="#0369A1" fillOpacity=".15" />
      <circle cx="89" cy="321" r="11" fill="#0369A1" stroke="#FFFFFF" strokeWidth="4" />
      <ellipse cx="328" cy="242" rx="16" ry="5" fill="#143f64" fillOpacity=".2" />
      <path d="M328 242c-5-7-26-27-26-44a26 26 0 0 1 52 0c0 17-21 37-26 44Z" fill="#0369A1" stroke="#FFFFFF" strokeWidth="3" />
      <path fill="#FFFFFF" d="m315 198 24-11-10 25-4-10Z" />
    </svg>
  );
}
