import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/useRedux';

export function ProtectedRoute({ children }) {
  const user = useAppSelector(state => state.auth.user);
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
