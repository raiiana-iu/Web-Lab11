import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  const { token } = useAuth();
  const location = useLocation();
  return token ? children : (
    <Navigate
      to='/login'
      state={{ from: location.pathname + location.search }}
      replace
    />
  );
}