import type { Area } from "@/lib/config";

const scenes: Record<string, { label: string; drawing: React.ReactNode }> = {
  ashford: {
    label: "Illustration of Ashford at dusk, with St Mary's Church, a train on a viaduct and the River Stour",
    drawing: (
      <>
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
      </>
    ),
  },
  canterbury: {
    label: "Illustration of Canterbury at dusk, with the cathedral, the Westgate towers and the River Stour",
    drawing: (
      <>
        {/* City roofs */}
        <path d="M150 300v-34l26-20 26 20v-12l30-22 30 22v14l24-18 28 20v30Zm810 0v-30l28-20 28 20v-14l24-18 26 18v14l30-22 30 22v-10l24-16 26 18v38Z" fill="#74152c" />
        {/* Cathedral: nave and choir, west towers, then Bell Harry */}
        <g transform="translate(175 75) scale(.75)">
        <g fill="#4e0c20">
          <path d="M520 300v-92h10l12-16h380l12 16h18v92Z" />
          <path d="M494 300V152h46v148Zm56 0V152h46v148Z" />
          <path d="M490 154v-20l4-18 4 18v10h38v-10l4-18 4 18v20Zm56 0v-20l4-18 4 18v10h38v-10l4-18 4 18v20Z" />
          <path d="M704 300V84h72v216Z" />
          <path d="M699 88V56l5-26 5 26v18h62V56l5-26 5 26v32Z" />
        </g>
        <path d="M494 154h12v146h-12Zm56 0h12v146h-12Zm154-66h18v212h-18Z" fill="#6e1a30" />
        <path d="M730 112c0-14 9-14 9 0v44h-9Zm17 0c0-14 9-14 9 0v44h-9Zm-227 70c0-12 10-12 10 0v30h-10Zm56 0c0-12 10-12 10 0v30h-10Z" fill="#ffd08f" />
        <path d="M614 226c0-14 14-14 14 0v36h-14Zm30 0c0-14 14-14 14 0v36h-14Zm30 0c0-14 14-14 14 0v36h-14Zm122 0c0-14 14-14 14 0v36h-14Zm30 0c0-14 14-14 14 0v36h-14Zm30 0c0-14 14-14 14 0v36h-14Zm30 0c0-14 14-14 14 0v36h-14Z" fill="#ffd08f" />
        </g>
        {/* Westgate: two round towers and the arch between them */}
        <path d="M1060 316h320v56h-320Z" fill="#5d1024" />
        <path d="M1130 372V214h200v158Z" fill="#5d1024" />
        <path d="M1110 372V196h-6v-20h14v8h12v-8h14v8h12v-8h14v20h-6v176Zm190 0V196h-6v-20h14v8h12v-8h14v8h12v-8h14v20h-6v176Z" fill="#8a2239" />
        <path d="M1170 214v-14h14v14h14v-14h14v14h14v-14h14v14h14v-14h14v14h14v-14h14v20h-126Z" fill="#5d1024" />
        <path d="M1202 372v-70c0-44 60-44 60 0v70Z" fill="#2b0612" />
        <path d="M1132 230h6v26h-6Zm196 0h6v26h-6Zm-100 6h8v22h-8Z" fill="#ffd08f" />
        {/* City wall */}
        <path d="M0 370v-54h20v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v10h24v-10h24v54Z" fill="#5d1024" />
        <path d="M1348 370v-54h24v-10h24v10h24v-10h20v64Z" fill="#5d1024" />
      </>
    ),
  },
};

/** The town at dusk, in front of the Downs. Without a town, just the Downs. */
export function Scene({ area, className }: { area?: Area; className?: string }) {
  const { label, drawing } = (area && scenes[area.slug]) ?? { label: "Illustration of the Downs and a river at dusk", drawing: null };
  return (
    <svg viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice" className={className} role="img"
      aria-label={label}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--kent)" }} /><stop offset="1" stopColor="#f58a6c" /></linearGradient>
        <linearGradient id="river" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2a58d" /><stop offset="1" stopColor="#0d6d8c" /></linearGradient>
        <linearGradient id="train" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#28507c" /><stop offset="1" stopColor="#12294a" /></linearGradient>
      </defs>
      <rect width="1440" height="400" fill="url(#sky)" />
      <circle cx="1010" cy="165" r="58" fill="#ffd9b8" />
      <path d="M0 215C180 150 330 140 520 190S860 235 1040 178s290-40 400-8v230H0Z" fill="#e0705f" />
      <path d="M0 250c220-60 400-20 600 5s420-50 840-22v170H0Z" fill="#b63c48" />
      {drawing}
      {/* River */}
      <path d="M0 366c240-10 420 8 720 0s480 6 720-2v40H0Z" fill="url(#river)" />
      <path d="M180 384h150M560 378h90M930 386h180M1240 380h80" stroke="#ffe3d2" strokeWidth="3" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}
