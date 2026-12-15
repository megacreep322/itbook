import wordmark from '../assets/itbook.png';
import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ArrowUpRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../store/auth';

export function LoginPage() {
  const { token, login } = useAuth();
  const [register, setRegister] = useState(false);
  const [visible, show] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (token) return <Navigate to="/" replace />;
  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      await login(
        fields.get('email').trim(),
        fields.get('password'),
        register ? fields.get('name').trim() : undefined,
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login">
      <aside>
        <div className="brand">
          <img src={wordmark} alt="ITBOOK" />
        </div>
        <div>
          <small>НГУЭУ • ИТ ХАБ</small>
          <h1>
            Бронирование
            <br />
            аудиторий
          </h1>
        </div>
      </aside>
      <form onSubmit={submit}>
        <h2>{register ? 'Регистрация' : 'Вход в ITBook'}</h2>
        {register && (
          <label>
            Имя
            <input name="name" minLength={2} maxLength={100} required autoComplete="name" />
          </label>
        )}
        <label>
          Электронная почта
          <input
            type="email"
            placeholder="name@example.ru"
            name="email"
            autoComplete="email"
            required
          />
        </label>
        <label>
          Пароль
          <div className="password">
            <input
              type={visible ? 'text' : 'password'}
              name="password"
              autoComplete={register ? 'new-password' : 'current-password'}
              required
              minLength={register ? 6 : 1}
              maxLength={72}
            />
            <button
              type="button"
              aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
              onClick={() => show(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          </div>
        </label>
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={busy}>
          {busy ? 'Подождите…' : register ? 'Создать аккаунт' : 'Войти'} <ArrowUpRight />
        </button>
        <button
          type="button"
          className="quiet"
          disabled={busy}
          onClick={() => {
            setRegister(!register);
            setError('');
          }}
        >
          {register ? 'Уже есть аккаунт? Войти' : 'Зарегистрироваться'}
        </button>
      </form>
    </main>
  );
}
