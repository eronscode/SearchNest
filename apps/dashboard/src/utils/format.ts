import { i18n } from '@/lib/i18n';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const formatNumber = (value: number) => new Intl.NumberFormat(i18n.language).format(value);

export const formatPercent = (share: number) =>
  new Intl.NumberFormat(i18n.language, { style: 'percent', maximumFractionDigits: 0 }).format(
    share,
  );

export const formatBytes = (bytes: number) => {
  const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte'] as const;
  const power = Math.min(
    units.length - 1,
    Math.floor(Math.log(Math.max(bytes, 1)) / Math.log(1024)),
  );
  return new Intl.NumberFormat(i18n.language, {
    style: 'unit',
    unit: units[power],
    unitDisplay: 'short',
    maximumFractionDigits: power === 0 ? 0 : 1,
  }).format(bytes / 1024 ** power);
};

export const formatDate = (value: string | Date) =>
  new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' }).format(new Date(value));

export const formatDateTime = (value: string | Date) =>
  new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value),
  );

export const formatRelativeTime = (value: string | Date, now = Date.now()) => {
  const elapsed = new Date(value).getTime() - now;
  const format = new Intl.RelativeTimeFormat(i18n.language, { numeric: 'auto' });
  if (Math.abs(elapsed) < MINUTE) return format.format(0, 'second');
  if (Math.abs(elapsed) < HOUR) return format.format(Math.round(elapsed / MINUTE), 'minute');
  if (Math.abs(elapsed) < DAY) return format.format(Math.round(elapsed / HOUR), 'hour');
  return format.format(Math.round(elapsed / DAY), 'day');
};
