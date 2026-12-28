import type { linkOuts } from "@/lib/config";

export function OtherPublishers({ links }: { links: ReturnType<typeof linkOuts> }) {
  return (
    <div className="bg-wash">
      <div className="gutter py-10">
        <h2 className="mb-4 font-serif text-2xl font-bold">From other publishers</h2>
        <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {links.map((l) => (
            <li key={l.url}>
              <a href={l.url} className="font-serif text-lg leading-snug font-bold hover:underline">{l.name}</a>
              <p className="text-soft">{l.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
