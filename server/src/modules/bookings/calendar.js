import { fail, asInt } from '../../shared/validate.js';

export const openingHour = 8;
export const closingHour = 20;
export function idNumber(value, name) {
  return asInt(value, name, { min: 1, max: 2147483647 });
}

export function calendarDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    fail('Укажите дату в формате YYYY-MM-DD');
  }
  const [year, month, day] = value.split('-').map(Number);
  const candidate = new Date();
  candidate.setHours(0, 0, 0, 0);
  candidate.setFullYear(year, month - 1, day);
  if (!year || candidate.getFullYear() !== year || candidate.getMonth() + 1 !== month || candidate.getDate() !== day) {
    fail('Такой даты нет в календаре');
  }
  return candidate;
}

export function bookingDay(value, now) {
  const day = calendarDay(value);
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 14);
  if (day < start || day > end) fail('Дата вне доступного периода записи');
  return day;
}
