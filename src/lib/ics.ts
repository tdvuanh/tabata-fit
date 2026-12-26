import type { Schedule } from './store';

const BYDAY = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
/** JS getDay() (0 = Sun) → 1 = Mon … 7 = Sun */
export const isoDow = (d: Date) => ((d.getDay() + 6) % 7) + 1;

function at(date: Date, time: string) {
  const [h, m] = time.split(':').map(Number);
  const d = new Date(date);
  d.setHours(h, m, 0, 0);
  return d;
}

/** Next local start time of a schedule at or after `from`, or null if a one-off already passed. */
export function nextOccurrence(s: Schedule, from = new Date()): Date | null {
  const [y, mo, d] = s.startDate.split('-').map(Number);
  const first = at(new Date(y, mo - 1, d), s.time);
  if (!s.repeatDays.length) return first >= from ? first : null;
  const day = first > from ? first : at(from, s.time);
  for (let i = 0; i < 8; i++) {
    const c = new Date(day);
    c.setDate(day.getDate() + i);
    if (s.repeatDays.includes(isoDow(c)) && c >= from && c >= first) return c;
  }
  return null;
}

const pad = (n: number) => String(n).padStart(2, '0');
const local = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
const esc = (t: string) => t.replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');

/** Buổi tập hiện ra sao trong lịch điện thoại. */
export interface CalendarEvent { title: string; detail: string; seconds: number }
const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

function span(s: Schedule, seconds: number) {
  const [y, mo, d] = s.startDate.split('-').map(Number);
  let start = at(new Date(y, mo - 1, d), s.time);
  // RRULE needs DTSTART to be one of the BYDAY days.
  if (s.repeatDays.length) start = nextOccurrence(s, start) ?? start;
  return { start, end: new Date(start.getTime() + Math.max(60, seconds) * 1000) };
}
const rule = (s: Schedule) => `RRULE:FREQ=WEEKLY;BYDAY=${s.repeatDays.map((n) => BYDAY[n - 1]).join(',')}`;

/** Mở Google Calendar với buổi tập điền sẵn, không cần tải file. */
export function googleUrl(s: Schedule, ev: CalendarEvent, tz = zone()): string {
  const { start, end } = span(s, ev.seconds);
  const q = new URLSearchParams({ action: 'TEMPLATE', text: ev.title, details: ev.detail, dates: `${local(start)}/${local(end)}`, ctz: tz });
  if (s.repeatDays.length) q.set('recur', rule(s));
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function toIcs(s: Schedule, ev: CalendarEvent, tz = zone()): string {
  const { start, end } = span(s, ev.seconds);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GymBub//VI', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${s.id}@tabata-pwa`, // giữ tên cũ để lịch đã thêm không bị nhân đôi
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=${tz}:${local(start)}`,
    `DTEND;TZID=${tz}:${local(end)}`,
    `SUMMARY:${esc(ev.title)}`,
    `DESCRIPTION:${esc(ev.detail)}`,
    ...(s.repeatDays.length ? [rule(s)] : []),
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(ev.title)}`, `TRIGGER:-PT${s.remindBeforeMin}M`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ];
  return lines.join('\r\n') + '\r\n';
}

/** Share the .ics file where the platform allows it, otherwise download it. */
export async function deliverIcs(text: string, name: string) {
  const file = new File([text], `${name}.ics`, { type: 'text/calendar' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(file);
  const a = Object.assign(document.createElement('a'), { href: url, download: file.name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
