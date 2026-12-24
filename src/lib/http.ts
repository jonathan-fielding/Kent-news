export async function get(url: string, headers: Record<string, string> = {}, timeout = 10_000) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(timeout) });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
  return res;
}
export const getJson = async <T>(url: string, headers?: Record<string, string>, timeout?: number) =>
  (await (await get(url, headers, timeout)).json()) as T;
