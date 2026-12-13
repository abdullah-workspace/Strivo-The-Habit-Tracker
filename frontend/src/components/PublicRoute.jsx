import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Skeleton from './Skeleton';

export default function PublicRoute({ children }) {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-4 p-6" aria-busy="true">
        <span className="sr-only">Checking your session</span>
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-32 w-full" />
      </main>
    );
  }
  if (user) {
    return <Navigate to="/app/dashboard" replace />;
  }
  return children || <Outlet />;
}
