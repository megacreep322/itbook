import { Link } from 'react-router-dom';
export function Plan({ rooms }) {
  const floors = [...new Set(rooms.map((room) => room.floor))].sort((a, b) => a - b);
  return (
    <div className="plan">
      <p>Условная схема по этажам</p>
      {floors.map((floor) => (
        <section key={floor}>
          <h3>Этаж {floor}</h3>
          <div>
            {rooms
              .filter((room) => room.floor === floor)
              .map((room) => (
                <Link key={room.id} to={'/rooms/' + room.id}>
                  <svg viewBox="0 0 180 100" aria-hidden="true">
                    <path
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      d="M66 98H2V2H178V98H106M66 98V72"
                    />
                    <path fill="none" stroke="currentColor" d="M66 72 Q106 72 106 98" />
                  </svg>
                  <span>{room.name}</span>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
