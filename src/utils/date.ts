export function isoToday() {
  return new Date().toISOString();
}

export function toDateKey(date: Date | string = new Date()) {
  const value = typeof date === 'string' ? new Date(date) : date;
  const year = value.getFullYear();
  const month = `${value.getMonth() + 1}`.padStart(2, '0');
  const day = `${value.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayKey() {
  return toDateKey(new Date());
}

export function weekStart(date = new Date()) {
  const copy = new Date(date);
  const day = copy.getDay() || 7;
  copy.setHours(0, 0, 0, 0);
  copy.setDate(copy.getDate() - day + 1);
  return copy.toISOString();
}

export function weekStartKey(date = new Date()) {
  return toDateKey(weekStart(date));
}

export function weekEndKey(date = new Date()) {
  const start = new Date(weekStart(date));
  start.setDate(start.getDate() + 6);
  return toDateKey(start);
}

export function addDays(date: Date | string, days: number) {
  const copy = typeof date === 'string' ? new Date(date) : new Date(date.getTime());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function addDaysKey(date: Date | string, days: number) {
  return toDateKey(addDays(date, days));
}

export function addDaysIso(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}
