import { marked } from 'marked';

marked.setOptions({
  gfm: true,
  breaks: false,
});

export function renderMarkdown(md?: string): string {
  if (!md) return '';
  const rawHtml = marked.parse(md, { async: false }) as string;
  // Strip any script tags defensively and open external links in a new tab
  return rawHtml
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(
      /<a\s+href="(https?:\/\/[^"]+)"/gi,
      '<a href="$1" target="_blank" rel="noopener noreferrer"',
    );
}

const MONTHS_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatHugoDate(dateInput?: string | Date | null, format = 'January 2006'): string {
  if (!dateInput) return 'Present';
  const dateStr = dateInput instanceof Date ? dateInput.toISOString().slice(0, 10) : String(dateInput).trim();
  if (!dateStr) return 'Present';

  // Parse YYYY-MM-DD cleanly in UTC to prevent timezone off-by-one shifts
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  let year: number;
  let monthIdx: number;
  let day: number;

  if (match) {
    year = Number(match[1]);
    monthIdx = Number(match[2]) - 1;
    day = Number(match[3]);
  } else {
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    year = parsed.getUTCFullYear();
    monthIdx = parsed.getUTCMonth();
    day = parsed.getUTCDate();
  }

  if (format === 'January 2006') {
    return `${MONTHS_FULL[monthIdx] ?? ''} ${year}`.trim();
  }
  if (format === 'Jan 2, 2006') {
    return `${MONTHS_SHORT[monthIdx] ?? ''} ${day}, ${year}`.trim();
  }
  if (format === '2006') {
    return String(year);
  }

  return `${MONTHS_SHORT[monthIdx] ?? ''} ${day}, ${year}`.trim();
}

export function normalizeUrl(url?: string): string {
  if (!url) return '#';
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('mailto:') ||
    url.startsWith('/') ||
    url.startsWith('#')
  ) {
    return url;
  }
  return `/${url}`;
}
