/** Fetches with a time limit, whatever the answer. */
export async function request(url: string, headers: Record<string, string> = {}, timeout = 10_000) {
  let res = await fetch(url, { headers, signal: AbortSignal.timeout(timeout) });
  // Busy: wait as long as it asks, within reason, and try twice more.
  for (let attempt = 1; attempt <= 2 && (res.status === 429 || res.status === 503); attempt++) {
    const seconds = Number(res.headers.get("retry-after")) || attempt * 2;
    await new Promise((done) => setTimeout(done, Math.min(seconds, 10) * 1000));
    res = await fetch(url, { headers, signal: AbortSignal.timeout(timeout) });
  }
  return res;
}

export async function get(url: string, headers?: Record<string, string>, timeout?: number) {
  const res = await request(url, headers, timeout);
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
  return res;
}
export const getJson = async <T>(url: string, headers?: Record<string, string>, timeout?: number) =>
  (await (await get(url, headers, timeout)).json()) as T;
