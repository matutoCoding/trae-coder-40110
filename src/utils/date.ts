export const formatDate = (date: string | Date, format: string = 'YYYY-MM-DD'): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
};

export const getWeekdayName = (weekday: number): string => {
  const names = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return names[weekday] || '';
};

export const getDaysDiff = (startDate: string, endDate: string): number => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = end.getTime() - start.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const generateWeeklyDates = (
  startDate: string,
  weekdays: number[],
  totalWeeks: number
): { checkIn: string; checkOut: string }[] => {
  const results: { checkIn: string; checkOut: string }[] = [];
  const start = new Date(startDate);
  const sortedWeekdays = [...weekdays].sort((a, b) => a - b);

  if (sortedWeekdays.length === 0) return results;

  for (let week = 0; week < totalWeeks; week++) {
    for (const weekday of sortedWeekdays) {
      const currentDate = new Date(start);
      const startWeekday = start.getDay();
      let dayDiff = weekday - startWeekday + week * 7;
      if (dayDiff < 0) dayDiff += 7;
      currentDate.setDate(start.getDate() + dayDiff);

      const checkIn = formatDate(currentDate, 'YYYY-MM-DD');
      const checkOutDate = new Date(currentDate);
      checkOutDate.setDate(checkOutDate.getDate() + 1);
      const checkOut = formatDate(checkOutDate, 'YYYY-MM-DD');

      results.push({ checkIn, checkOut });
    }
  }

  return results;
};

export const getMonthDays = (year: number, month: number): Date[] => {
  const days: Date[] = [];
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const firstWeekday = firstDay.getDay();
  for (let i = firstWeekday - 1; i >= 0; i--) {
    const d = new Date(year, month, -i);
    days.push(d);
  }

  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push(new Date(year, month, d));
  }

  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) {
    days.push(new Date(year, month + 1, i));
  }

  return days;
};

export const isSameDay = (d1: Date, d2: Date): boolean => {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
};

export const isToday = (date: Date): boolean => {
  return isSameDay(date, new Date());
};

export const addDays = (date: Date, days: number): Date => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};
