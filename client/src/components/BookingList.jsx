import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useData } from '../api/useData';
import { useAuth } from '../store/auth';

export function BookingList({ admin = false }) {
  const token = useAuth((s) => s.token);
  const [date, setDate] = useState('');
  const [roomId, setRoom] = useState('');
  const [state, setState] = useState('');
  const [query, search] = useState('');
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const params = new URLSearchParams();
  if (date) params.set('date', date);
  if (roomId) params.set('roomId', roomId);
  const { data, error, loading, reload } = useData(
    admin ? '/api/bookings?' + params : '/api/bookings/my',
  );
  const byDate = new Map();
  for (const entry of data || []) {
    if (state && entry.status !== state) continue;
    const text = [entry.roomName, entry.userName, entry.purpose].join(' ').toLowerCase();
    if (!text.includes(query.toLowerCase().trim())) continue;
    if (!byDate.has(entry.date)) byDate.set(entry.date, []);
    byDate.get(entry.date).push(entry);
  }
  async function cancel(row) {
    if (
      !confirm(
        'Отменить бронь ' +
          row.roomName +
          ' на ' +
          row.date.slice(0, 10) +
          ' в ' +
          row.slot +
          ':00?',
      )
    )
      return;
    setBusy(true);
    setFailure('');
    try {
      await api('/api/bookings/' + row.id + '/cancel', { token, method: 'POST' });
      reload();
    } catch (err) {
      setFailure(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <div className="toolbar">
        <h1>{admin ? 'Все брони' : 'Мои брони'}</h1>
        <Link to="/">Выбрать аудиторию</Link>
      </div>
      <div className="row">
        <label>
          Поиск в списке
          <input
            type="search"
            value={query}
            placeholder="Комната или цель"
            onChange={(event) => search(event.target.value)}
          />
        </label>
        {admin && (
          <>
            <label>
              Дата
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label>
              ID аудитории
              <input
                type="number"
                min="1"
                value={roomId}
                onChange={(e) => setRoom(e.target.value)}
              />
            </label>
          </>
        )}
        <label>
          Статус
          <select value={state} onChange={(e) => setState(e.target.value)}>
            <option value="">Все</option>
            <option value="active">Активные</option>
            <option value="cancelled">Отменённые</option>
          </select>
        </label>
      </div>
      {loading && <p role="status">Загружаем брони…</p>}
      {(error || failure) && (
        <p role="alert">
          {error || failure}
          <button
            onClick={() => {
              setFailure('');
              reload();
            }}
          >
            Обновить
          </button>
        </p>
      )}
      {data && byDate.size === 0 && <p>Записей по этим условиям нет</p>}
      {Array.from(byDate, ([day, entries]) => (
        <section className="agenda" key={day}>
          <h2>
            {new Date(day).toLocaleDateString('ru-RU', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              timeZone: 'UTC',
            })}
          </h2>
          {entries.map((entry) => (
            <article key={entry.id}>
              <time>
                {entry.slot}:00 — {entry.slot + 1}:00
              </time>
              <div>
                <h3>{entry.roomName}</h3>
                {admin && <span>{entry.userName}</span>}
                <p>{entry.purpose}</p>
              </div>
              {entry.status === 'cancelled' ? (
                <span>Отменена</span>
              ) : (
                <button className="quiet" disabled={busy} onClick={() => cancel(entry)}>
                  Отменить
                </button>
              )}
            </article>
          ))}
        </section>
      ))}
    </section>
  );
}
