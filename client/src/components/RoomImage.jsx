const names = [
  '2-411',
  '2-412',
  '3-105',
  '3-210',
  'Переговорная "Байкал"',
  'Переговорная "Обь"',
  'Коворкинг-зона',
  'Медиа-студия',
];
export function RoomImage({ room }) {
  const index = names.indexOf(room.name);
  const fallback = index < 0 ? '/cover.webp' : '/space-' + index + '.webp';
  return (
    <img
      loading="lazy"
      alt={room.photoUrl ? room.name : 'Иллюстрация помещения'}
      src={room.photoUrl || fallback}
      onError={(event) => {
        if (event.target.getAttribute('src') !== fallback) event.target.src = fallback;
      }}
    />
  );
}
