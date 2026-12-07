import { useState } from 'react';
import { useAuth } from '../AuthContext.jsx';
import { Navigate, useLocation } from 'react-router-dom';

export default function LoginPage() {
  const auth = useAuth(),
    location = useLocation();
  const [register, setRegister] = useState(false),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);

  if (auth.token)
    return <Navigate to={location.state?.from || '/'} replace />;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');

    const body = Object.fromEntries(new FormData(e.target));

    try {
      await (register ? auth.register : auth.login)(body);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <h1>{register ? 'Register' : 'Login'}</h1>

      <p>{auth.message}</p>

      <form onSubmit={submit}>
        <input
          name='email'
          type='email'
          placeholder='Email'
          required
        />

        <input
          name='password'
          type='password'
          placeholder='Password'
          required
        />

        <button disabled={busy}>
          {register ? 'Register' : 'Login'}
        </button>
      </form>

      <p role='alert'>{error}</p>

      <button onClick={() => setRegister(!register)}>
        {register ? 'Back to login' : 'Create account'}
      </button>
    </main>
  );
}