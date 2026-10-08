import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import BloodAvailabilityPage from './pages/public/BloodAvailabilityPage';
import FindDonorPage from './pages/public/FindDonorPage';
import HospitalsPage from './pages/public/HospitalsPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

// Donor Pages
import DonorDashboard from './pages/donor/DonorDashboard';
import DonorProfile from './pages/donor/DonorProfile';
import DonorRequests from './pages/donor/DonorRequests';
import DonorDonations from './pages/donor/DonorDonations';
import DonorAvailability from './pages/donor/DonorAvailability';

// Receiver Pages
import ReceiverDashboard from './pages/receiver/ReceiverDashboard';
import CreateRequestPage from './pages/receiver/CreateRequestPage';
import MyRequestsPage from './pages/receiver/MyRequestsPage';
import FindBloodPage from './pages/receiver/FindBloodPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminDonors from './pages/admin/AdminDonors';
import AdminRequests from './pages/admin/AdminRequests';
import AdminInventory from './pages/admin/AdminInventory';
import AdminHospitals from './pages/admin/AdminHospitals';
import AdminDonations from './pages/admin/AdminDonations';
import AdminAuditHistory from './pages/admin/AdminAuditHistory';

// Error Page
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/blood-availability" element={<BloodAvailabilityPage />} />
        <Route path="/find-donor" element={<FindDonorPage />} />
        <Route path="/hospitals" element={<HospitalsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Donor Protected Portal */}
      <Route element={<DashboardLayout allowedRoles={['donor', 'admin']} />}>
        <Route path="/donor/dashboard" element={<DonorDashboard />} />
        <Route path="/donor/profile" element={<DonorProfile />} />
        <Route path="/donor/requests" element={<DonorRequests />} />
        <Route path="/donor/donations" element={<DonorDonations />} />
        <Route path="/donor/availability" element={<DonorAvailability />} />
      </Route>

      {/* Receiver Protected Portal */}
      <Route element={<DashboardLayout allowedRoles={['receiver', 'admin']} />}>
        <Route path="/receiver/dashboard" element={<ReceiverDashboard />} />
        <Route path="/receiver/create-request" element={<CreateRequestPage />} />
        <Route path="/receiver/my-requests" element={<MyRequestsPage />} />
        <Route path="/receiver/find-blood" element={<FindBloodPage />} />
      </Route>

      {/* Admin Protected Console */}
      <Route element={<DashboardLayout allowedRoles={['admin']} />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/donors" element={<AdminDonors />} />
        <Route path="/admin/requests" element={<AdminRequests />} />
        <Route path="/admin/inventory" element={<AdminInventory />} />
        <Route path="/admin/hospitals" element={<AdminHospitals />} />
        <Route path="/admin/donations" element={<AdminDonations />} />
        <Route path="/admin/history" element={<AdminAuditHistory />} />
      </Route>
    </Routes>
  );
}

export default App;
