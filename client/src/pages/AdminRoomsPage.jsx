import { useState } from 'react';
import { api } from '../api/client';
import { useData } from '../api/useData';
import { useAuth } from '../store/auth';
import { RoomImage } from '../components/RoomImage';

export function AdminRoomsPage() {
  const token = useAuth((state) => state.token);
  const { data, error, loading, reload } = useData('/api/rooms');
  const [editing, edit] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [issue, setIssue] = useState('');
  async function send(path, options, message) {
    setBusy(true);
    setIssue('');
    setNotice('');
    try {
      await api('/api/rooms' + path, { token, ...options });
      setNotice(message);
      reload();
      return true;
    } catch (err) {
      setIssue(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function save(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    body.floor = Number(body.floor);
    body.capacity = Number(body.capacity);
    const saved = await send(
      editing ? '/' + editing.id : '',
      { method: editing ? 'PATCH' : 'POST', body },
      'Аудитория сохранена',
    );
    if (saved) {
      form.reset();
      edit(null);
    }
  }
  function archive(room) {
    if (confirm('Скрыть ' + room.name + ' из каталога?'))
      send('/' + room.id, { method: 'DELETE' }, 'Аудитория скрыта');
  }
  function upload(input, id) {
    const file = input.files[0];
    if (!file) return;
    const form = new FormData();
    form.append('photo', file);
    input.value = '';
    send('/' + id + '/photo', { method: 'POST', form }, 'Фото обновлено');
  }
  return (
    <section>
      <h1>Управление аудиториями</h1>
      <form key={editing?.id || 'new'} className="room-form" onSubmit={save}>
        <label>
          Название
          <input name="name" minLength="2" maxLength="100" required defaultValue={editing?.name} />
        </label>
        <label>
          Мест
          <input
            name="capacity"
            type="number"
            min="1"
            max="500"
            required
            defaultValue={editing?.capacity ?? 6}
          />
        </label>
        <label>
          Этаж
          <input
            name="floor"
            type="number"
            min="0"
            max="20"
            required
            defaultValue={editing?.floor ?? 1}
          />
        </label>
        <label>
          Описание
          <input name="description" maxLength="1000" defaultValue={editing?.description} />
        </label>
        <button disabled={busy}>{editing ? 'Сохранить' : 'Создать'}</button>
        {editing && (
          <button type="button" className="quiet" disabled={busy} onClick={() => edit(null)}>
            Отмена
          </button>
        )}
      </form>
      {(error || issue) && (
        <p role="alert">
          {error || issue}
          <button
            onClick={() => {
              setIssue('');
              reload();
            }}
          >
            Обновить
          </button>
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      {loading && <p>Загрузка…</p>}
      {data?.length === 0 && <p>Добавьте первую аудиторию</p>}
      <div className="records">
        {data?.map((room) => (
          <article key={room.id}>
            <RoomImage room={room} />
            <div>
              <h3>{room.name}</h3>
              <p>
                ID {room.id} · Этаж {room.floor} · Мест: {room.capacity}
              </p>
            </div>
            <label>
              Фото до 2 МБ
              <input
                type="file"
                disabled={busy}
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) => upload(event.target, room.id)}
              />
            </label>
            <div className="row">
              <button
                disabled={busy}
                onClick={() => {
                  edit(room);
                  window.scrollTo(0, 0);
                }}
              >
                Изменить
              </button>
              <button
                disabled={busy || editing?.id === room.id}
                className="quiet"
                onClick={() => archive(room)}
              >
                Скрыть
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
