"use client";

/** Until someone picks a theme the site follows their device, so there is no state to render here:
 *  CSS decides which label and icon show, which keeps the server and browser markup the same. */
function toggle() {
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const next = (root.dataset.theme ?? system) === "dark" ? "light" : "dark";
  // Switching back to the device's own theme goes back to following the device.
  if (next === system) delete root.dataset.theme;
  else root.dataset.theme = next;
  try {
    if (next === system) localStorage.removeItem("theme");
    else localStorage.setItem("theme", next);
  } catch {
    // Storage can be blocked. The choice then lasts until the page is reloaded.
  }
}

const icon = { viewBox: "0 0 24 24", className: "size-6", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export function ThemeToggle({ className = "" }: { className?: string }) {
  return (
    <button type="button" onClick={toggle} className={`-mr-2.5 grid size-11 cursor-pointer place-items-center rounded-full hover:bg-white/15 ${className}`}>
      <span className="dark:hidden">
        <span className="sr-only">Switch to dark mode</span>
        <svg {...icon}><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" /></svg>
      </span>
      <span className="hidden dark:block">
        <span className="sr-only">Switch to light mode</span>
        <svg {...icon}><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" /></svg>
      </span>
    </button>
  );
}
