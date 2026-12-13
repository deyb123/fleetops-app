/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { FleetProvider, useFleet } from './context/FleetContext';
import { AppShell } from './components/AppShell';
import { ConfirmModal } from './components/ConfirmModal';
import { ToastContainer } from './components/ToastContainer';
import { ActivityLogsPage } from './pages/ActivityLogsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DeliveriesPage } from './pages/DeliveriesPage';
import { DriversPage } from './pages/DriversPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { FuelManagementPage } from './pages/FuelManagementPage';
import { GpsMonitoringPage } from './pages/GpsMonitoringPage';
import { LoginPage } from './pages/LoginPage';
import { MaintenancePage } from './pages/MaintenancePage';
import { ReportsPage } from './pages/ReportsPage';
import { SignUpPage } from './pages/SignUpPage';
import { TripsPage } from './pages/TripsPage';
import { UserManagementPage } from './pages/UserManagementPage';
import { VehiclesPage } from './pages/VehiclesPage';

const ActiveRouteView: React.FC = () => {
  const { currentPage, isAuthenticated } = useFleet();

  if (!isAuthenticated) {
    return currentPage === 'signup' ? <SignUpPage /> : <LoginPage />;
  }

  if (currentPage === 'login') return <LoginPage />;
  if (currentPage === 'signup') return <SignUpPage />;

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'gps':
        return <GpsMonitoringPage />;
      case 'vehicles':
        return <VehiclesPage />;
      case 'drivers':
        return <DriversPage />;
      case 'trips':
        return <TripsPage />;
      case 'fuel':
        return <FuelManagementPage />;
      case 'maintenance':
        return <MaintenancePage />;
      case 'deliveries':
        return <DeliveriesPage />;
      case 'expenses':
        return <ExpensesPage />;
      case 'reports':
        return <ReportsPage />;
      case 'users':
        return <UserManagementPage />;
      case 'activity':
        return <ActivityLogsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return <AppShell>{renderPage()}</AppShell>;
};

export default function App() {
  return (
    <FleetProvider>
      <ActiveRouteView />
      <ConfirmModal />
      <ToastContainer />
    </FleetProvider>
  );
}
