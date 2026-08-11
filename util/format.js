/**
 * Display formatting, ported from Android's util/HikeFormatter.java.
 *
 * ANDROID_APP_SPEC.md section 9 requires one shared formatting module so the form,
 * confirmation, list and detail screens format identically. Every formatter here
 * falls back to the raw value if parsing fails, so bad data is displayed rather
 * than crashing the screen.
 */

// Fixed English names rather than toLocaleDateString(). The spec pins the output to
// "Sat, 12 Jul 2025"; toLocaleDateString would follow the device locale and produce a
// different string on a non-English emulator, breaking parity with the Android app.
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/** Shown wherever an optional value was left blank. */
export const EM_DASH = '—';

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/;

function pad2(value) {
  return value < 10 ? `0${value}` : String(value);
}

/**
 * Parse "yyyy-MM-dd" into a Date in LOCAL time.
 *
 * Deliberately not `new Date(iso)`: the JavaScript engine treats a bare date-only
 * string as UTC midnight, so in any timezone behind UTC the resulting Date falls on
 * the previous day and the list would show the wrong date. Splitting the parts by
 * hand and using the Date(y, m, d) constructor keeps it local.
 */
export function parseIsoDate(iso) {
  if (typeof iso !== 'string') return null;
  const parts = ISO_DATE.exec(iso.trim());
  if (!parts) return null;
  const date = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Parse "yyyy-MM-dd HH:mm" into a Date in local time. Same reasoning as above. */
export function parseIsoDateTime(iso) {
  if (typeof iso !== 'string') return null;
  const parts = ISO_DATE_TIME.exec(iso.trim());
  if (!parts) return null;
  const date = new Date(
    Number(parts[1]),
    Number(parts[2]) - 1,
    Number(parts[3]),
    Number(parts[4]),
    Number(parts[5]),
  );
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Date -> "yyyy-MM-dd". This is the storage format for hikes.date. */
export function toIsoDate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** Date -> "yyyy-MM-dd HH:mm". This is the storage format for observations.observed_at. */
export function toIsoDateTime(date) {
  return `${toIsoDate(date)} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/** "2025-07-12" -> "Sat, 12 Jul 2025". Used by the list, detail and confirm screens. */
export function formatHikeDate(iso) {
  const date = parseIsoDate(iso);
  if (!date) return iso || EM_DASH;
  return `${DAY_NAMES[date.getDay()]}, ${pad2(date.getDate())} `
    + `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * "2025-07-12" -> "12 Jul 2025".
 * The compact form, because the search screen puts two date fields side by side.
 */
export function formatSearchDate(iso) {
  const date = parseIsoDate(iso);
  if (!date) return iso || '';
  return `${pad2(date.getDate())} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

/** "2025-07-12 14:30" -> "Sat, 12 Jul 2025 14:30". */
export function formatObservationDateTime(iso) {
  const date = parseIsoDateTime(iso);
  if (!date) return iso || EM_DASH;
  return `${DAY_NAMES[date.getDay()]}, ${pad2(date.getDate())} `
    + `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()} `
    + `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/**
 * Total minutes -> "2h 05m".
 * Duration is stored as one integer of total minutes (not hours + minutes), so the
 * split back out happens only at display time.
 */
export function formatDuration(totalMinutes) {
  const total = Number(totalMinutes);
  if (!Number.isFinite(total) || total < 0) return EM_DASH;
  return `${Math.floor(total / 60)}h ${pad2(total % 60)}m`;
}

/** 12.5 -> "12.5 km". */
export function formatLength(km) {
  const value = Number(km);
  if (!Number.isFinite(value)) return EM_DASH;
  return `${value} km`;
}

/** 1 / 0 / true / false -> "Yes" / "No". */
export function formatParking(parkingAvailable) {
  return parkingAvailable ? 'Yes' : 'No';
}

/** Any blank optional value renders as an em dash rather than an empty gap. */
export function orDash(value) {
  if (value === null || value === undefined) return EM_DASH;
  const text = String(value).trim();
  return text.length > 0 ? text : EM_DASH;
}
