import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import Loader from '@/components/ui/Loader';
import { ROUTES } from '@/constants/routes';
import { buildLoginRedirect } from '@/utils/routeBuilders';

const AdminRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#080000' }}>
        <Loader />
      </div>
    );
  }

  if (!currentUser) {
    const target = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to={buildLoginRedirect(target)} replace />;
  }

  if (currentUser.role !== 'admin') {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return children;
};

export default AdminRoute;
