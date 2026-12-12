import { AppError } from '../../shared/errors.js';
import { asInt, asText, fail } from '../../shared/validate.js';
import { findById as findRoom } from '../rooms/repo.js';
import * as bookings from './repo.js';
import { bookingDay, calendarDay, closingHour, idNumber, openingHour } from './calendar.js';

async function ensureRoom(roomId) {
  if (!(await findRoom(roomId))?.isActive) {
    throw new AppError(404, 'NOT_FOUND', 'Аудитория недоступна');
  }
}

function conflict() {
  return new AppError(409, 'SLOT_TAKEN', 'Это время уже забронировано');
}

const clockLabel = hour => String(hour).padStart(2, '0') + ':00';

export async function getSlots(value, date, user) {
  bookingDay(date, new Date());
  const roomId = idNumber(value, 'roomId');
  await ensureRoom(roomId);
  const occupied = await bookings.findActiveByRoomDate(roomId, date);
  const slots = [];
  for (let slot = openingHour; slot < closingHour; slot++) {
    const match = occupied.find(item => item.slot === slot);
    slots.push({
      slot,
      label: clockLabel(slot) + '-' + clockLabel(slot + 1),
      status: match ? 'busy' : 'free',
      isMine: Boolean(match && match.userId === user.id),
    });
  }
  return slots;
}

export async function create(user, { roomId, date, slot, purpose = '' } = {}) {
  const now = new Date();
  const room = idNumber(roomId, 'roomId');
  const day = bookingDay(date, now);
  const hour = asInt(slot, 'slot', { min: openingHour, max: closingHour - 1 });
  const details = asText(purpose, 'purpose', { min: 0, max: 200 });
  day.setHours(hour);
  if (day <= now) fail('Этот интервал уже начался');
  await ensureRoom(room);
  if (await bookings.existsActive(room, date, hour)) throw conflict();
  try {
    return await bookings.insert({ userId: user.id, roomId: room, date, slot: hour, purpose: details });
  } catch (error) {
    if (error.code === '23505') throw conflict();
    throw error;
  }
}

export function listMy(user, status) {
  const supported = ['active', 'cancelled'];
  if (status !== undefined && !supported.includes(status)) fail('Выберите допустимый статус брони');
  return bookings.findByUser(user.id, status);
}

export async function cancel(user, value) {
  const id = idNumber(value, 'id');
  const booking = await bookings.findById(id);
  if (!booking) throw new AppError(404, 'NOT_FOUND', 'Такой брони нет');
  const mayCancel = user.role === 'admin' || user.id === booking.userId;
  if (!mayCancel) throw new AppError(403, 'FORBIDDEN', 'У вас нет права отменить эту бронь');
  if (booking.status !== 'active') fail('Эта бронь уже отменена');
  return bookings.setStatus(id, 'cancelled');
}

export function listAll({ date, roomId } = {}) {
  if (date !== undefined) calendarDay(date);
  return bookings.findAllWithNames({ date, roomId: roomId === undefined ? undefined : idNumber(roomId, 'roomId') });
}
