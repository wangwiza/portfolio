const formatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

export function formatDate(date: Date): string {
  return formatter.format(date);
}

export function formatYearRange(startDate: Date, endDate: Date): string {
  return `${startDate.getUTCFullYear()}-${endDate.getUTCFullYear()}`;
}

const padMonth = (value: number) => String(value).padStart(2, '0');

export function formatMonthRange(startDate: Date, endDate: Date): string {
  const start = `${startDate.getUTCFullYear()}-${padMonth(startDate.getUTCMonth() + 1)}`;
  const end = `${endDate.getUTCFullYear()}-${padMonth(endDate.getUTCMonth() + 1)}`;
  return `${start} — ${end}`;
}
