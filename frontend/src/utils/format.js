const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const plural = (count, unit) => `${count} ${unit}${count === 1 ? '' : 's'} ago`;

/** "5m", or "5 minutes ago" when long is set. After a week it is a date such as "14 Dec". */
export function timeAgo(value, { long = false, now = Date.now() } = {}) {
  const date = new Date(value);
  const age = now - date;
  if (age < MINUTE) return 'Just now';
  for (const [limit, size, unit] of [
    [HOUR, MINUTE, 'minute'],
    [DAY, HOUR, 'hour'],
    [7 * DAY, DAY, 'day'],
  ]) {
    const count = Math.floor(age / size);
    if (age < limit) return long ? plural(count, unit) : `${count}${unit[0]}`;
  }
  const sameYear = date.getFullYear() === new Date(now).getFullYear();
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    ...(!sameYear && { year: 'numeric' }),
  });
}

/** 950 stays "950", 12400 becomes "12.4K". */
export const compactNumber = (value) =>
  new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value);

/** "Liked by you and 4 others" */
export function likeSummary({ likedByMe, likedBy, likesCount }) {
  const name = likedByMe ? 'you' : likedBy.at(-1);
  if (!likesCount || !name) return '';
  const others = likesCount - 1;
  if (!others) return `Liked by ${name}`;
  return `Liked by ${name} and ${compactNumber(others)} ${others === 1 ? 'other' : 'others'}`;
}
