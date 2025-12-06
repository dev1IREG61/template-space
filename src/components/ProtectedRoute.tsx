import { Navigate } from 'react-router-dom';
import Cookies from 'js-cookie';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = Cookies.get('token') || localStorage.getItem('authToken');
  
  if (!token) {
    return <Navigate to="/signin" replace />;
  }
  
  return <>{children}</>;
}
