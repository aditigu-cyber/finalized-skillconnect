import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { CartProvider } from './context/CartContext';
import { ProtectedRoute, PublicEntryRoute } from './components/navigation/ProtectedRoute';

import WelcomePage from './pages/auth/WelcomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

import SelectInterestsPage from './pages/onboarding/SelectInterestsPage';
import SelectCityPage from './pages/onboarding/SelectCityPage';
import SelectLearningModePage from './pages/onboarding/SelectLearningModePage';
import OnboardingCompletePage from './pages/onboarding/OnboardingCompletePage';

import ParticipantDashboardPage from './pages/participant/ParticipantDashboardPage';
import WorkshopDiscoveryPage from './pages/participant/WorkshopDiscoveryPage';
import WorkshopDetailsPage from './pages/participant/WorkshopDetailsPage';
import CitiesPage from './pages/participant/CitiesPage';
import MyRegistrationsPage from './pages/participant/MyRegistrationsPage';
import ParticipantProfilePage from './pages/participant/ParticipantProfilePage';
import WorkshopGalleryPage from './pages/participant/WorkshopGalleryPage';
import CartPage from './pages/participant/CartPage';
import CheckoutPage from './pages/participant/CheckoutPage';
import OrderPage from './pages/participant/OrderPage';

import CommunitiesPage from './pages/communities/CommunitiesPage';
import CommunityInfoPage from './pages/communities/CommunityInfoPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import OrganizerDashboardPage from './pages/organizer/OrganizerDashboardPage';

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <PublicEntryRoute>
            <WelcomePage />
          </PublicEntryRoute>
        }
      />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Onboarding */}
      <Route
        path="/onboarding/interests"
        element={
          <ProtectedRoute>
            <SelectInterestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/onboarding/city"
        element={
          <ProtectedRoute>
            <SelectCityPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/onboarding/mode"
        element={
          <ProtectedRoute>
            <SelectLearningModePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/onboarding/complete"
        element={
          <ProtectedRoute>
            <OnboardingCompletePage />
          </ProtectedRoute>
        }
      />

      {/* Participant & Shared Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <ParticipantDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/discover"
        element={
          <ProtectedRoute>
            <WorkshopDiscoveryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/workshops/:id"
        element={
          <ProtectedRoute>
            <WorkshopDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/cities"
        element={
          <ProtectedRoute>
            <CitiesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/registrations"
        element={
          <ProtectedRoute>
            <MyRegistrationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ParticipantProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/gallery"
        element={
          <ProtectedRoute>
            <WorkshopGalleryPage />
          </ProtectedRoute>
        }
      />

      {/* Cart, checkout and orders (participants only) */}
      <Route
        path="/cart"
        element={
          <ProtectedRoute allowedRoles={['participant']}>
            <CartPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/checkout"
        element={
          <ProtectedRoute allowedRoles={['participant']}>
            <CheckoutPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders/:orderId"
        element={
          <ProtectedRoute allowedRoles={['participant']}>
            <OrderPage />
          </ProtectedRoute>
        }
      />

      {/* Communities */}
      <Route
        path="/communities"
        element={
          <ProtectedRoute>
            <CommunitiesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/communities/:workshopId"
        element={
          <ProtectedRoute>
            <CommunitiesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/communities/:workshopId/info"
        element={
          <ProtectedRoute>
            <CommunityInfoPage />
          </ProtectedRoute>
        }
      />

      {/* Conductor Routes */}
      <Route
        path="/conductor"
        element={
          <ProtectedRoute allowedRoles={['conductor', 'admin']}>
            <OrganizerDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/conductor/workshops"
        element={
          <ProtectedRoute allowedRoles={['conductor', 'admin']}>
            <OrganizerDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/conductor/attendance"
        element={
          <ProtectedRoute allowedRoles={['conductor', 'admin']}>
            <OrganizerDashboardPage />
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/workshops"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/attendance"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/cities"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/announcements"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <AppProvider>
              <CartProvider>
                <AppRoutes />
              </CartProvider>
            </AppProvider>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
