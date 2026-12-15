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
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const params = new URLSearchParams();
  if (date) params.set('date', date);
  if (roomId) params.set('roomId', roomId);
  const { data, error, loading, reload } = useData(
    admin ? '/api/bookings?' + params : '/api/bookings/my',
  );
  const records = data?.filter((row) => !state || row.status === state);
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
      {records?.length === 0 && <p>Бронирований нет</p>}
      <div className="records">
        {records?.map((row) => (
          <article key={row.id}>
            <div>
              <h3>{row.roomName}</h3>
              <p>
                {row.date.slice(0, 10).split('-').reverse().join('.')} · {row.slot}:00–
                {row.slot + 1}:00
              </p>
            </div>
            <div>
              {admin && <b>{row.userName}</b>}
              <p>{row.purpose}</p>
            </div>
            {row.status === 'active' ? (
              <button className="quiet" disabled={busy} onClick={() => cancel(row)}>
                Отменить
              </button>
            ) : (
              <span>Отменена</span>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
