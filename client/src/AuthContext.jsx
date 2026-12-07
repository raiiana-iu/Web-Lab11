import { createContext, useContext, useState, useEffect } from 'react';
import * as api from './api/auth.js';
import { configure } from './api/request.js';

const Context = createContext(null);export const useAuth = () => useContext(Context);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem('session') || 'null'));
  const [message, setMessage] = useState('');

  function logout(expired = false) {
    localStorage.removeItem('session');
    configure(null, () => {});
    setSession(null);
    setMessage(expired ? 'Your session has expired' : '');
  }

  function save(s) {
    localStorage.setItem('session', JSON.stringify(s));
    configure(s.token, () => logout(true));
    setSession(s);
  }

  configure(session?.token, () => logout(true));

  useEffect(() => {
    if (session?.token)
      api.me().catch(() => {});
  }, [session?.token]);

  async function login(body) {
    const { data } = await api.login(body);
    save(data);
    setMessage('');
  }

  async function register(body) {
    await api.register(body);
    await login(body);
  }

  return (
    <Context.Provider value={{
      user: session?.user,
      token: session?.token,
      login,
      register,
      logout,
      message
    }}>
      {children}
    </Context.Provider>
  );
}