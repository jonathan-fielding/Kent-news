const TZ = "Europe/London";
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, ...o });

const long = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
const short = fmt({ day: "numeric", month: "short" });
const withYear = fmt({ day: "numeric", month: "short", year: "numeric" });
const time = fmt({ day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const clock = fmt({ hour: "2-digit", minute: "2-digit" });
const month = fmt({ month: "long", year: "numeric" });

export const longDate = (iso: string) => long.format(new Date(iso));
export const shortDate = (iso: string) => short.format(new Date(iso));
export const shortDateYear = (iso: string) => withYear.format(new Date(iso));
export const dateTime = (iso: string) => time.format(new Date(iso));
export const clockTime = (iso: string) => clock.format(new Date(iso));
export const monthName = (ym: string) => month.format(new Date(`${ym}-15T12:00:00Z`));
export const plural = (n: number, one: string, many = `${one}s`) =>
  `${n.toLocaleString("en-GB")} ${n === 1 ? one : many}`;
