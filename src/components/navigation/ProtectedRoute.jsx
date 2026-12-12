import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BrandMark from '../common/BrandMark';

export function getHomeRouteForRole(role) {
  if (role === 'admin') return '/admin';
  if (role === 'conductor') return '/conductor';
  return '/dashboard';
}

export function AuthLoadingScreen() {
  return (
    <div className="min-h-screen bg-soft-lilac flex flex-col items-center justify-center gap-3 text-on-surface">
      <BrandMark className="w-14 h-14 text-primary motion-safe:animate-pulse" />
      <p className="font-label text-label-lg text-on-surface-muted">Loading SkillConnect...</p>
    </div>
  );
}

export function ProtectedRoute({ children, allowedRoles }) {
  const { currentUser, authLoading } = useAuth();
  if (authLoading) return <AuthLoadingScreen />;
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to={getHomeRouteForRole(currentUser.role)} replace />;
  }
  return children;
}

export function PublicEntryRoute({ children }) {
  const { currentUser, authLoading } = useAuth();
  if (authLoading) return <AuthLoadingScreen />;
  if (currentUser) {
    return <Navigate to={getHomeRouteForRole(currentUser.role)} replace />;
  }
  return children;
}
