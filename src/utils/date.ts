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
