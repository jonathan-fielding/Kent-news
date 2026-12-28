import type { Article } from "@/lib/articles";

/** Simple stand-ins for photographs. Decorative: the headline carries the meaning. */
const art: Record<Article["section"], React.ReactNode> = {
  Roads: (
    <>
      <rect width="320" height="180" fill="#f0927a" /><circle cx="250" cy="56" r="24" fill="#ffd9b8" />
      <path d="M0 108c80-22 190-28 320-4v76H0Z" fill="#b63c48" />
      <path d="M128 98h40l92 82H40Z" fill="#4e0c20" />
      <path d="M147 110h5l1 14h-7Zm-2 26h11l2 20h-15Zm-3 34h18l1 10h-20Z" fill="#ffe3d2" />
    </>
  ),
  Council: (
    <>
      <rect width="320" height="180" fill="#f0927a" /><circle cx="262" cy="62" r="26" fill="#ffd9b8" />
      <path d="M0 112c90-34 200-30 320-6v74H0Z" fill="#d3645a" /><path d="M0 150h320v30H0Z" fill="#7a1a30" />
      <path d="M70 150V84h180v66Z" fill="#a33145" /><path d="M160 84h90v66h-90Z" fill="#8a2239" />
      <path d="M58 84 160 40l102 44Z" fill="#4e0c20" /><path d="M146 46V20h28v26Z" fill="#74152c" /><path d="M142 20 160 6l18 14Z" fill="#4e0c20" />
      <circle cx="160" cy="33" r="7" fill="#ffd9b8" />
      <path d="M86 98h18v24H86Zm34 0h18v24h-18Zm62 0h18v24h-18Zm34 0h18v24h-18Z" fill="#ffd08f" />
      <path d="M150 150v-34h20v34Z" fill="#3a0818" />
    </>
  ),
  Crime: (
    <>
      <rect width="320" height="180" fill="#8f0d26" /><path d="M0 60h320v120H0Z" fill="#a81f38" />
      <path d="M0 180V96h60V70h54v110Zm230 0V60h50v32h40v88Z" fill="#4e0c20" />
      <path d="M20 112h12v14H20Zm56-24h12v14H76Zm174-10h12v14h-12Z" fill="#ffd08f" />
      <path d="M150 60h40l14 52h-68Z" fill="#2f83a3" /><path d="M170 60h20l14 52h-34Z" fill="#0d6d8c" />
      <path d="M144 50h52v10h-52Zm-12 62h76v10h-76Zm32 10h12v58h-12Z" fill="#2b0612" />
      <path d="M158 70h8l-6 34h-10Z" fill="#bfe3ee" />
    </>
  ),
  Flooding: (
    <>
      <rect width="320" height="180" fill="#f58a6c" /><circle cx="84" cy="66" r="26" fill="#ffd9b8" />
      <path d="M0 96c70-30 130-18 190-6s90 0 130-12v102H0Z" fill="#b63c48" />
      <path d="M0 122c80-14 150 8 320-6v64H0Z" fill="#3b86a0" /><path d="M0 150c90-10 190 10 320-4v34H0Z" fill="#0d5a75" />
      <path d="M206 44h28v82c-10 6-18-4-28 0Z" fill="#fff1e4" /><path d="M226 44h8v82l-8 1Z" fill="#e6c3b0" />
      <path d="M206 58h14m-14 14h20m-20 14h14m-14 14h20" stroke="#4e0c20" strokeWidth="3" />
      <path d="M40 140h60m30 18h50m80-20h34" stroke="#ffe3d2" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  Planning: (
    <>
      <rect width="320" height="180" fill="#f7b79a" /><path d="M0 140h320v40H0Z" fill="#8a2239" />
      <path d="M52 140V92l44-30 44 30v48Z" fill="#a33145" /><path d="M84 140v-30h24v30Z" fill="#4e0c20" />
      <path d="M214 140V30h9v110Zm-40-102h116v8H174Z" fill="#4e0c20" /><path d="M188 46h4v34h-4Z" fill="#4e0c20" />
      <path d="M176 80h28v18h-28Z" fill="#0d6d8c" />
      <path d="M150 140v-24h50v24Zm58 0v-12h60v12Z" fill="#d3645a" />
      <path d="M0 150h320v5H0Z" fill="#ffd08f" />
    </>
  ),
  "Food hygiene": (
    <>
      <rect width="320" height="180" fill="#f3a48b" />
      <path d="M0 132h320v48H0Z" fill="#8a2239" /><path d="M0 132h320v6H0Z" fill="#b63c48" />
      <path d="M92 74h110v58a10 10 0 0 1-10 10h-90a10 10 0 0 1-10-10Z" fill="#0d6d8c" /><path d="M160 74h42v58a10 10 0 0 1-10 10h-32Z" fill="#0a566f" />
      <path d="M86 66h122v10H86Z" fill="#3b93b0" /><path d="M138 56h18v10h-18Zm64 30h34v9h-34ZM58 86h34v9H58Z" fill="#4e0c20" />
      <path d="M256 40h7v96h-7Zm-6-22h19v28h-19Z" fill="#74152c" />
    </>
  ),
};

export function SectionArt({ section, className }: { section: Article["section"]; className?: string }) {
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>{art[section]}</svg>
  );
}
