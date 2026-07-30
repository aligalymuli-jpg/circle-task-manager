import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    // Если не авторизован, отправляем на страницу логина
    return <Navigate to="/login" replace />;
  }

  return children;
};