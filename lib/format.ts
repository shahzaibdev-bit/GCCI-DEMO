export const TODAY = new Date('2026-12-12T10:30:00+05:00');

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

export function pkr(value: number, opts: { compact?: boolean; sign?: boolean } = {}) {
  const sign = opts.sign && value > 0 ? '+' : value < 0 ? '−' : '';
  const v = Math.abs(value);
  if (opts.compact) {
    if (v >= 10_000_000) return `${sign}PKR ${(v / 10_000_000).toFixed(2)} Cr`;
    if (v >= 100_000) return `${sign}PKR ${(v / 100_000).toFixed(v >= 1_000_000 ? 1 : 2)} Lac`;
    if (v >= 1000) return `${sign}PKR ${(v / 1000).toFixed(1)}K`;
  }
  return `${sign}PKR ${v.toLocaleString('en-PK')}`;
}

export function num(value: number) {
  return value.toLocaleString('en-PK');
}

export function compact(value: number) {
  if (value >= 10_000_000) return `${(value / 10_000_000).toFixed(1)}Cr`;
  if (value >= 100_000) return `${(value / 100_000).toFixed(1)}L`;
  if (value >= 1000) return `${Math.round(value / 1000)}K`;
  return String(value);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function date(iso: string | undefined) {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function dateTime(iso: string | undefined) {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${date(iso)}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function daysBetween(a: string, b: Date | string = TODAY) {
  const end = typeof b === 'string' ? new Date(b) : b;
  return Math.round((new Date(a).getTime() - end.getTime()) / 86_400_000);
}

export function relative(iso: string) {
  const diff = Math.round((TODAY.getTime() - new Date(iso).getTime()) / 60_000);
  if (diff < 1) return 'just now';
  if (diff < 60) return `${diff} min ago`;
  if (diff < 1440) return `${Math.round(diff / 60)} h ago`;
  const days = Math.round(diff / 1440);
  if (days < 30) return `${days} d ago`;
  return date(iso);
}

export function nowIso() {
  // Demo clock: real elapsed time added to the fixed demo date so new entries sort after seed data
  const start = (globalThis as { __demoStart?: number }).__demoStart ?? ((globalThis as { __demoStart?: number }).__demoStart = Date.now());
  return new Date(TODAY.getTime() + (Date.now() - start)).toISOString();
}

export function initials(name: string) {
  return name.split(/\s+/).filter((p) => /^[A-Za-z]/.test(p)).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}

export function maskCnic(cnic: string) {
  return `${cnic.slice(0, 5)}-•••••••-${cnic.slice(-1)}`;
}
