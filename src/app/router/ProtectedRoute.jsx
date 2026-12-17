import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import Loader from '@/components/ui/Loader';
import { buildLoginRedirect } from '@/utils/routeBuilders';

const ProtectedRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loader message="Authenticating..." />;
  if (!currentUser) {
    const target = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to={buildLoginRedirect(target)} replace />;
  }

  return children;
};

export default ProtectedRoute;
