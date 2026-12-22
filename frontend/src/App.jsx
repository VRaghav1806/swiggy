import { useCallback, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import AppSplashLoader from './components/AppSplashLoader';
import ProtectedRoute, { getHomePathForRole } from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import StudentRegisterPage from './pages/StudentRegisterPage';
import StudentSlotsPage from './pages/student/StudentSlotsPage';
import RestaurantMenuPage from './pages/student/RestaurantMenuPage';
import CheckoutPage from './pages/student/CheckoutPage';
import StudentOrdersPage from './pages/student/StudentOrdersPage';
import OrderDetailQrPage from './pages/student/OrderDetailQrPage';
import DailyMealPlanPage from './pages/student/DailyMealPlanPage';
import MonthlyBillPage from './pages/student/MonthlyBillPage';
import RestaurantDashboardPage from './pages/restaurant/RestaurantDashboardPage';
import BreakMenuManagePage from './pages/restaurant/BreakMenuManagePage';
import SlotPrepSummaryPage from './pages/restaurant/SlotPrepSummaryPage';
import PickupQueuePage from './pages/pickup/PickupQueuePage';
import QrScannerPage from './pages/pickup/QrScannerPage';
import CampusAdminDashboardPage from './pages/campus-admin/CampusAdminDashboardPage';
import SwiggyAdminDashboardPage from './pages/swiggy-admin/SwiggyAdminDashboardPage';
import PilotMetricsPage from './pages/swiggy-admin/PilotMetricsPage';

function RootRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? getHomePathForRole(user.role) : '/login'} replace />;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <main key={location.pathname} className="animate-fade-up">
      <Routes location={location}>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<StudentRegisterPage />} />

        <Route
          path="/student/meal-plan"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <DailyMealPlanPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/monthly-bill"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <MonthlyBillPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/slots"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <StudentSlotsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/menu/:restaurantId"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <RestaurantMenuPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/checkout"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/orders"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <StudentOrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/orders/:orderId"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <OrderDetailQrPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/restaurant/dashboard"
          element={
            <ProtectedRoute allowedRoles={['RESTAURANT_OWNER']}>
              <RestaurantDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/restaurant/menu"
          element={
            <ProtectedRoute allowedRoles={['RESTAURANT_OWNER']}>
              <BreakMenuManagePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/restaurant/slots/:slotId/prep"
          element={
            <ProtectedRoute allowedRoles={['RESTAURANT_OWNER']}>
              <SlotPrepSummaryPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/pickup/queue"
          element={
            <ProtectedRoute allowedRoles={['PICKUP_STAFF']}>
              <PickupQueuePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pickup/scan"
          element={
            <ProtectedRoute allowedRoles={['PICKUP_STAFF']}>
              <QrScannerPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/campus-admin"
          element={
            <ProtectedRoute allowedRoles={['CAMPUS_ADMIN']}>
              <CampusAdminDashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/swiggy-admin"
          element={
            <ProtectedRoute allowedRoles={['SWIGGY_ADMIN']}>
              <SwiggyAdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/swiggy-admin/metrics"
          element={
            <ProtectedRoute allowedRoles={['SWIGGY_ADMIN']}>
              <PilotMetricsPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </main>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const handleSplashDone = useCallback(() => setShowSplash(false), []);

  return (
    <AuthProvider>
      {showSplash && <AppSplashLoader onDone={handleSplashDone} />}
      <BrowserRouter>
        <Navbar />
        <AnimatedRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

