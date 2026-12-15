import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Users, Layers, ArrowUpRight, Map, Search, LayoutGrid } from 'lucide-react';
import { useData } from '../api/useData';
import { RoomImage } from '../components/RoomImage';
import { Plan } from '../components/Plan';
export function RoomsPage() {
  const [params, setParams] = useSearchParams();
  const [phrase, setPhrase] = useState(params.get('q') || '');
  useEffect(() => {
    const timer = setTimeout(() => {
      if ((params.get('q') || '') !== phrase.trim()) {
        const query = new URLSearchParams(params);
        if (phrase.trim()) query.set('q', phrase.trim());
        else query.delete('q');
        setParams(query, { replace: true });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [params, phrase, setParams]);
  const [plan, setPlan] = useState(false);
  const { data: rooms, loading, error, reload } = useData('/api/rooms?' + params);
  function filter(event) {
    const { name, value } = event.target;
    const query = new URLSearchParams(params);
    if (value) query.set(name, value);
    else query.delete(name);
    setParams(query, { replace: true });
  }
  return (
    <section className="catalog">
      <p className="eyebrow">НГУЭУ / ИТ ХАБ</p>
      <div className="toolbar">
        <h1>Выбор пространства</h1>
        <button className="quiet" onClick={() => setPlan(!plan)}>
          {plan ? (
            <>
              <LayoutGrid />
              Каталог
            </>
          ) : (
            <>
              <Map />
              Схема этажей
            </>
          )}
        </button>
      </div>
      <div className="filters">
        <label>
          <span className="row">
            <Search />
            Поиск
          </span>
          <input
            type="search"
            value={phrase}
            maxLength={100}
            onChange={(e) => setPhrase(e.target.value)}
            placeholder="Номер или название"
          />
        </label>
        <label>
          Мест от
          <input
            name="capacity"
            type="number"
            min="1"
            max="500"
            value={params.get('capacity') || ''}
            onChange={filter}
            placeholder="Любое число"
          />
        </label>
        <label>
          Этаж
          <select name="floor" value={params.get('floor') || ''} onChange={filter}>
            <option value="">Все этажи</option>
            {Array.from({ length: 21 }, (_, n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <button
          className="quiet"
          onClick={() => {
            setPhrase('');
            setParams({}, { replace: true });
          }}
        >
          Сбросить
        </button>
      </div>
      {loading && <p role="status">Загрузка аудиторий…</p>}
      {error && (
        <p role="alert">
          {error}
          <button onClick={reload}>Повторить</button>
        </p>
      )}
      {rooms?.length === 0 && (
        <p role="status">Подходящих аудиторий нет. Измените условия поиска.</p>
      )}
      {rooms?.length > 0 &&
        (plan ? (
          <Plan rooms={rooms} />
        ) : (
          <div className="spaces">
            {rooms.map((room) => (
              <Link className="space" key={room.id} to={'/rooms/' + room.id}>
                <RoomImage room={room} />
                <div className="info">
                  <h3>{room.name}</h3>
                  <p>{room.description}</p>
                  <div className="row">
                    <Users />
                    {room.capacity} мест <Layers />
                    {room.floor} этаж
                  </div>
                </div>
                <span className="go">
                  Расписание
                  <ArrowUpRight />
                </span>
              </Link>
            ))}
          </div>
        ))}
    </section>
  );
}
