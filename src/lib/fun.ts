// Kleine helpers voor de jolige uitstraling: deterministische kleuren,
// gezichtjes en scheve hoekjes op basis van een id of naam.

function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const COLORS = ["#ff5fa2", "#36c5f0", "#ffd23f", "#7bd389", "#b388ff", "#ff8c42", "#5ee7df"];
const FACES = ["😎", "🤪", "😏", "🤓", "😜", "🥸", "🤠", "😇", "🙃", "🤡", "👽", "🦄", "🐸", "🐙", "🦊"];

export const colorFor = (key: string) => COLORS[hash(key) % COLORS.length];
export const faceFor = (key: string) => FACES[hash(key + "face") % FACES.length];

/** Kantelhoek tussen -2.5 en 2.5 graden. */
export const tiltFor = (key: string) => ((hash(key + "tilt") % 50) - 25) / 10;

const EXCLAIMS = ["POW!", "BAM!", "ZING!", "KAPOW!", "WHAM!", "BOEM!", "YES!", "TOP!"];
export const randomExclaim = () => EXCLAIMS[Math.floor(Math.random() * EXCLAIMS.length)];

export const TZ = "Europe/Amsterdam";

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("nl-NL", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });
}

/** "2026-10" voor een Date, in Amsterdamse tijd. */
export function monthKey(d: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: TZ }).formatToParts(d);
  const y = parts.find((p) => p.type === "year")!.value;
  const m = parts.find((p) => p.type === "month")!.value;
  return `${y}-${m}`;
}

export function monthLabel(key: string) {
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString("nl-NL", { month: "long", year: "numeric", timeZone: "UTC" });
}

export function shiftMonth(key: string, delta: number) {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}
