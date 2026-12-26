const dailyDateFormat = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export const formatDailyDate = (date: string): string => dailyDateFormat.format(new Date(`${date}T00:00:00Z`));
