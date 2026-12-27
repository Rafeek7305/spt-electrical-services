import { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { SEO } from '../../components/common/SEO';
import { AdminLoginForm } from '../../components/admin/AdminLoginForm';
import {
  loginAdmin,
  createAdminAccount,
  subscribeToAuthState
} from '../../services/authService';

export const AdminLoginPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (authLoading) {
    return null;
  }

  if (user) {
    return <Navigate to="/admin" replace />;
  }

  const handleLoginAttempt = async ({ email, password }, setError) => {
    const result = await loginAdmin(email, password);
    if (!result.success) {
      setError(result.error || 'Login failed.');
      return;
    }
    navigate('/admin', { replace: true });
  };

  const handleCreateAccount = async ({ phone, username, password }, setError) => {
    const result = await createAdminAccount({ phone, username, password });
    if (!result.success) {
      setError(result.error || 'Failed to create account.');
      return false;
    }
    navigate('/admin', { replace: true });
    return true;
  };

  return (
    <>
      <SEO
        title="Admin Login | S.P.T. Electrical Services"
        description="Admin login portal for S.P.T. Electrical Services."
        robots="noindex, nofollow"
      />
      <AdminLoginForm
        onLoginSuccess={handleLoginAttempt}
        onCreateAccount={handleCreateAccount}
      />
    </>
  );
};
