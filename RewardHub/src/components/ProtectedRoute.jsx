import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import LoadingScreen from './LoadingScreen';

export default function ProtectedRoute({ children, skipOnboardingCheck = false }) {
  const { currentUser, userProfile, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!currentUser) return <Navigate to="/auth" replace />;

  if (
    !skipOnboardingCheck &&
    userProfile &&
    !userProfile.onboardingComplete &&
    !userProfile.onboardingSkipped
  ) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
}
