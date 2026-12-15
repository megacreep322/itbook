import wordmark from '../assets/itbook.png';
import { NavLink, Link, Outlet } from 'react-router-dom';
import { CalendarDays, LayoutGrid, DoorOpen, BookOpen, LogOut } from 'lucide-react';
import { useAuth } from '../store/auth';
export function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="shell">
      <header>
        <Link to="/" className="brand">
          <img src={wordmark} alt="ITBOOK" />
        </Link>
        <nav>
          <NavLink to="/" end>
            <LayoutGrid />
            Пространства
          </NavLink>
          <NavLink to="/my">
            <CalendarDays />
            Мои брони
          </NavLink>
          {user?.role === 'admin' && (
            <>
              <NavLink to="/admin/rooms">
                <DoorOpen />
                Управление
              </NavLink>
              <NavLink to="/admin/bookings">
                <BookOpen />
                Все брони
              </NavLink>
            </>
          )}
        </nav>
        <div className="account">
          <span title={user?.email}>{user?.name}</span>
          <button aria-label="Выйти" title="Выйти" onClick={logout}>
            <LogOut />
          </button>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
