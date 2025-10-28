import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

export interface DateRange {
  from: Date;
  to: Date;
}

export function parseDateString(dateStr: string): Date {
  if (dateStr.toLowerCase() === 'today') {
    return dayjs().startOf('day').toDate();
  }

  if (dateStr.toLowerCase() === 'yesterday') {
    return dayjs().subtract(1, 'day').startOf('day').toDate();
  }

  const parsed = dayjs(dateStr);
  if (!parsed.isValid()) {
    throw new Error(`Invalid date string: ${dateStr}`);
  }

  return parsed.toDate();
}

export function getDateRange(from?: string, to?: string, date?: string, hours?: number): DateRange {
  // If hours is specified, use it to calculate the date range from current time
  if (hours !== undefined) {
    const now = dayjs();
    return {
      from: now.subtract(hours, 'hour').toDate(),
      to: now.toDate(),
    };
  }

  if (date) {
    const targetDate = parseDateString(date);
    return {
      from: dayjs(targetDate).startOf('day').toDate(),
      to: dayjs(targetDate).endOf('day').toDate(),
    };
  }

  if (from && to) {
    return {
      from: dayjs(parseDateString(from)).startOf('day').toDate(),
      to: dayjs(parseDateString(to)).endOf('day').toDate(),
    };
  }

  if (from) {
    return {
      from: dayjs(parseDateString(from)).startOf('day').toDate(),
      to: dayjs().endOf('day').toDate(),
    };
  }

  // Default to today if no date parameters provided
  return {
    from: dayjs().startOf('day').toDate(),
    to: dayjs().endOf('day').toDate(),
  };
}

export function formatDate(date: Date, format = 'YYYY-MM-DD HH:mm:ss'): string {
  return dayjs(date).format(format);
}

export function dateToUnixTimestamp(date: Date): number {
  return Math.floor(date.getTime() / 1000);
}

export function unixTimestampToDate(timestamp: number): Date {
  return new Date(timestamp * 1000);
}
