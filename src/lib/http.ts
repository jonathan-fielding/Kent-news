import "server-only";

export async function get(url: string, headers: Record<string, string> = {}) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
  return res;
}
export const getJson = async <T>(url: string, headers?: Record<string, string>) =>
  (await (await get(url, headers)).json()) as T;
