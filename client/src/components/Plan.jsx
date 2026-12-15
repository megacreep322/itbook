import { Link } from 'react-router-dom';
export function Plan({ rooms }) {
  const levels = Array.from(new Set(rooms.map((r) => r.floor))).sort((a, b) => b - a);
  return (
    <div className="plan">
      <p>Условная схема здания · выберите помещение</p>
      {levels.map((level) => (
        <div key={level} className="level">
          <strong>
            {level}
            <small>этаж</small>
          </strong>
          <div className="levelRooms">
            {rooms
              .filter((r) => r.floor === level)
              .map((room) => (
                <Link key={room.id} to={'/rooms/' + room.id}>
                  <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
                    <path fill="#FAA718" d="M2 14 24 3 46 14 24 25Z" />
                    <path fill="#D76F02" d="M2 16 23 27V45L2 34Z" />
                    <path fill="#3B200B" d="M25 27 46 16V34L25 45Z" />
                  </svg>
                  <span>
                    {room.name}
                    <small>Мест: {room.capacity}</small>
                  </span>
                </Link>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
