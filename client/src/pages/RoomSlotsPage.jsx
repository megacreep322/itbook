import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { useData } from '../api/useData';
import { api } from '../api/client';
import { useAuth } from '../store/auth';
import { RoomImage } from '../components/RoomImage';

const clock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Novosibirsk',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23',
});
function localTime() {
  const values = Object.fromEntries(
    clock.formatToParts(new Date()).map((part) => [part.type, part.value]),
  );
  const date = [values.year, values.month, values.day].join('-');
  const hour = values.hour;
  return { date, hour: Number(hour) };
}
function offset(day, count) {
  const d = new Date(day);
  d.setUTCDate(d.getUTCDate() + count);
  return d.toISOString().slice(0, 10);
}
export function RoomSlotsPage() {
  const { id } = useParams();
  const token = useAuth((s) => s.token);
  const [now, setNow] = useState(localTime);
  useEffect(() => {
    const timer = setInterval(() => setNow(localTime()), 30000);
    return () => clearInterval(timer);
  }, []);
  const [chosen, setChosen] = useState('');
  const date = chosen > now.date ? chosen : now.date;
  const room = useData('/api/rooms/' + id);
  const { data, loading, error, reload } = useData('/api/rooms/' + id + '/slots?date=' + date);
  const [freeOnly, setFreeOnly] = useState(false);
  const [selection, select] = useState(null);
  const selected = selection?.date === date ? selection.slot : null;
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [failure, setFailure] = useState('');
  function reset() {
    setNotice('');
    setFailure('');
    select(null);
  }
  function pick(day) {
    reset();
    setChosen(day);
  }
  async function book(e) {
    e.preventDefault();
    if (!selected || busy) return;
    setBusy(true);
    setFailure('');
    const purpose = new FormData(e.currentTarget).get('purpose');
    try {
      await api('/api/bookings', {
        token,
        method: 'POST',
        body: { date, roomId: Number(id), slot: selected.slot, purpose },
      });
      setNotice(
        'Бронь подтверждена · ' + date.split('-').reverse().join('.') + ' · ' + selected.label,
      );
      select(null);
      reload();
    } catch (err) {
      setFailure(err.message);
      if (err.status === 409) {
        select(null);
        reload();
      }
    } finally {
      setBusy(false);
    }
  }
  const available = (data || []).filter(
    (item) => item.status === 'free' && (date !== now.date || item.slot > now.hour),
  );
  return (
    <section>
      <Link className="row" to="/">
        <ArrowLeft />К аудиториям
      </Link>
      {room.error && <p role="alert">{room.error}</p>}
      {room.data && (
        <div className="summary">
          <RoomImage room={room.data} />
          <div>
            <h1>{room.data.name}</h1>
            <p>{room.data.description}</p>
            <p>
              Этаж {room.data.floor} · Мест: {room.data.capacity}
            </p>
          </div>
        </div>
      )}
      <div className="toolbar">
        <h2>Расписание</h2>
        <button
          className="quiet"
          disabled={busy || loading}
          onClick={() => {
            reset();
            reload();
          }}
        >
          <RefreshCw />
          Обновить
        </button>
      </div>
      <label>
        Дата бронирования
        <input
          type="date"
          disabled={busy}
          value={date}
          min={now.date}
          max={offset(now.date, 14)}
          onChange={(event) => {
            if (event.target.validity.valid) pick(event.target.value);
          }}
        />
      </label>
      <div className="toolbar">
        <p>Новосибирск · свободных часов: {available.length}</p>
        <button className="quiet" aria-pressed={freeOnly} onClick={() => setFreeOnly(!freeOnly)}>
          {freeOnly ? 'Все часы' : 'Только свободные'}
        </button>
      </div>
      {data && freeOnly && !available.length && <p>На эту дату нет свободного времени.</p>}
      {error && <p role="alert">{error}</p>}
      {loading && <p role="status">Обновляем расписание…</p>}
      {notice && (
        <p role="status">
          {notice} · <Link to="/my">Мои брони</Link>
        </p>
      )}
      {failure && <p role="alert">{failure}</p>}
      <div className="schedule">
        <div className="hours">
          {(freeOnly ? available : data)?.map((item) => {
            const past = date === now.date && item.slot <= now.hour;
            const locked = item.status === 'busy' || past;
            return (
              <button
                key={item.slot}
                className={item.isMine ? 'mine' : ''}
                disabled={busy || locked}
                aria-pressed={selected?.slot === item.slot}
                onClick={() => {
                  reset();
                  select({ date, slot: item });
                  requestAnimationFrame(() =>
                    document.querySelector('.reserve')?.scrollIntoView({ block: 'nearest' }),
                  );
                }}
              >
                {item.label}
                <small>
                  {item.isMine ? 'Моя бронь' : past ? 'Недоступно' : locked ? 'Занято' : 'Свободно'}
                </small>
              </button>
            );
          })}
        </div>
        {selected && (
          <form className="reserve" onSubmit={book}>
            <h3>{selected.label}</h3>
            <label>
              Цель встречи
              <input maxLength={200} name="purpose" placeholder="Необязательно" />
            </label>
            <button disabled={busy || !room.data}>{busy ? 'Сохраняю…' : 'Забронировать'}</button>
            <button type="button" className="quiet" disabled={busy} onClick={reset}>
              Отмена
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
