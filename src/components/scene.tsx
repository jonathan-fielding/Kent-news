/** Ashford at dusk: the Downs, St Mary's tower, a high-speed train and the Stour. */
export function Scene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice" className={className} role="img"
      aria-label="Illustration of Ashford at dusk, with St Mary's Church, a train on a viaduct and the River Stour">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--kent)" }} /><stop offset="1" stopColor="#f58a6c" /></linearGradient>
        <linearGradient id="river" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2a58d" /><stop offset="1" stopColor="#0d6d8c" /></linearGradient>
        <linearGradient id="train" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#28507c" /><stop offset="1" stopColor="#12294a" /></linearGradient>
      </defs>
      <rect width="1440" height="400" fill="url(#sky)" />
      <circle cx="1010" cy="165" r="58" fill="#ffd9b8" />
      <path d="M0 215C180 150 330 140 520 190S860 235 1040 178s290-40 400-8v230H0Z" fill="#e0705f" />
      <path d="M0 250c220-60 400-20 600 5s420-50 840-22v170H0Z" fill="#b63c48" />
      {/* Town roofs */}
      <path d="M560 282v-30l22-18 22 18v-14l26-20 26 20v16l20-14 24 16v26Zm280 0v-28l24-18 26 18v-10l22-16 24 16v14l26-16 26 18v22Z" fill="#74152c" />
      {/* St Mary's tower */}
      <g fill="#4e0c20">
        <path d="M690 290v-42l46-22 46 22v42Z" />
        <path d="M768 290V128h58v162Z" />
        <path d="M764 130v-30l5-20 5 20v18h46v-18l5-20 5 20v30Z" />
      </g>
      <path d="M768 130h16v160h-16Z" fill="#6e1a30" />
      <path d="M790 168c0-16 16-16 16 0v24h-16Zm0 48c0-14 16-14 16 0v18h-16Z" fill="#ffd08f" />
      {/* Train */}
      <path d="M0 262h470c34 0 62 10 82 30H0Z" fill="url(#train)" />
      <path d="M0 270h466c10 0 18 3 24 8H0Z" fill="#ffd9a0" />
      <path d="M130 262v30M270 262v30M410 262v30" stroke="#0b1a31" strokeWidth="4" />
      <path d="M496 270c16 3 28 8 38 16h-26Z" fill="#0b1a31" />
      {/* Viaduct */}
      <path d="M0 292h1440v78h-34c0-54-76-54-76 0h-44c0-54-76-54-76 0h-44c0-54-76-54-76 0h-44c0-54-76-54-76 0h-44c0-54-76-54-76 0h-44c0-54-76-54-76 0h-44c0-54-76-54-76 0h-44c0-54-76-54-76 0h-44c0-54-76-54-76 0h-44c0-54-76-54-76 0h-44c0-54-76-54-76 0H86c0-54-76-54-76 0H0Z" fill="#5d1024" />
      <path d="M0 292h1440v7H0Z" fill="#a33145" />
      {/* River */}
      <path d="M0 366c240-10 420 8 720 0s480 6 720-2v40H0Z" fill="url(#river)" />
      <path d="M180 384h150M560 378h90M930 386h180M1240 380h80" stroke="#ffe3d2" strokeWidth="3" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}
