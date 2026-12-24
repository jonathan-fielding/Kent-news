import type { Story } from "@/lib/stories";

/** Simple stand-ins for photographs. Decorative: the headline carries the meaning. */
const art: Record<Story["section"], React.ReactNode> = {
  Council: (
    <>
      <rect width="320" height="180" fill="#c9d6dc" />
      <path d="M0 150h320v30H0Z" fill="#8d9a86" />
      <path d="M70 150V84h180v66Z" fill="#b98468" /><path d="M160 84h90v66h-90Z" fill="#a87459" />
      <path d="M58 84 160 40l102 44Z" fill="#54403a" /><path d="M146 46V20h28v26Z" fill="#e9e3d6" /><path d="M142 20 160 6l18 14Z" fill="#54403a" />
      <circle cx="160" cy="33" r="7" fill="#fff" stroke="#54403a" strokeWidth="2" />
      <path d="M86 98h18v24H86Zm34 0h18v24h-18Zm62 0h18v24h-18Zm34 0h18v24h-18Z" fill="#eef4f5" />
      <path d="M150 150v-34h20v34Z" fill="#3c2c28" />
    </>
  ),
  Crime: (
    <>
      <rect width="320" height="180" fill="#1d2b3d" />
      <path d="M0 180V96h60V70h54v110Zm230 0V60h50v32h40v88Z" fill="#131d2a" />
      <path d="M20 112h12v14H20Zm56-24h12v14H76Zm174-10h12v14h-12Z" fill="#e8c987" />
      <path d="M150 60h40l14 52h-68Z" fill="#2c74c4" /><path d="M170 60h20l14 52h-34Z" fill="#1f5b9f" />
      <path d="M144 50h52v10h-52Zm-12 62h76v10h-76Zm32 10h12v58h-12Z" fill="#0c131c" />
      <path d="M158 70h8l-6 34h-10Z" fill="#a9d0f5" />
    </>
  ),
  Flooding: (
    <>
      <rect width="320" height="180" fill="#bcd0d8" />
      <path d="M0 96c70-30 130-18 190-6s90 0 130-12v102H0Z" fill="#7f9a78" />
      <path d="M0 122c80-14 150 8 320-6v64H0Z" fill="#3f8199" /><path d="M0 150c90-10 190 10 320-4v34H0Z" fill="#2c677d" />
      <path d="M206 44h28v112h-28Z" fill="#f7f5ee" /><path d="M226 44h8v112h-8Z" fill="#d6d3c6" />
      <path d="M206 58h14m-14 14h20m-20 14h14m-14 14h20m-20 14h14" stroke="#222" strokeWidth="3" />
      <path d="M200 126c20-6 28 6 44 0v34h-44Z" fill="#3f8199" />
      <path d="M40 140h60m30 18h50m80-20h34" stroke="#cfe4ea" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  "Food hygiene": (
    <>
      <rect width="320" height="180" fill="#dfe3df" />
      <path d="M0 132h320v48H0Z" fill="#a9adab" /><path d="M0 132h320v6H0Z" fill="#c9cdca" />
      <path d="M92 74h110v58a10 10 0 0 1-10 10h-90a10 10 0 0 1-10-10Z" fill="#69737a" /><path d="M160 74h42v58a10 10 0 0 1-10 10h-32Z" fill="#525b62" />
      <path d="M86 66h122v10H86Z" fill="#838d94" /><path d="M138 56h18v10h-18Z" fill="#2c3236" /><path d="M202 86h34v9h-34ZM58 86h34v9H58Z" fill="#2c3236" />
      <path d="M256 40h7v96h-7Zm-6-22h19v28h-19Z" fill="#8a5a3c" />
    </>
  ),
};

export function SectionArt({ section, className }: { section: Story["section"]; className?: string }) {
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>{art[section]}</svg>
  );
}
