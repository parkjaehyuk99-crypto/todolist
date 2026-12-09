export const pad = n => String(n).padStart(2, '0');

export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function dayOffset(n, base = new Date()) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + n);
  return ymd(d);
}

export const todayYmd = (base = new Date()) => ymd(base);

function parseLocal(date, time) {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time ? time.split(':').map(Number) : [23, 59];
  return new Date(y, m - 1, d, hh, mm);
}

export function dueMs(t) {
  if (!t || !t.date) return null;
  const ms = parseLocal(t.date, t.time).getTime();
  return Number.isNaN(ms) ? null : ms;
}

export function dateLabel(date, time) {
  if (!date) return time || '';
  const d = parseLocal(date, '');
  if (Number.isNaN(d.getTime())) return time || '';
  const text = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return time ? `${text}, ${time}` : text;
}

export function formatRemaining(ms) {
  const m = Math.floor(ms / 60000);
  if (m < 60) return `in ${Math.max(1, m)}m`;
  if (m < 1440) return `in ${Math.floor(m / 60)}h`;
  return `in ${Math.floor(m / 1440)}d`;
}
