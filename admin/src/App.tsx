import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { AuthProvider } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BannerList from './pages/Banners/List';
import BannerForm from './pages/Banners/Form';
import ActivityList from './pages/Activities/List';
import ActivityForm from './pages/Activities/Form';
import StoreList from './pages/Stores/List';
import StoreForm from './pages/Stores/Form';
import DoctorList from './pages/Doctors/List';
import DoctorForm from './pages/Doctors/Form';
import ServiceList from './pages/Services/List';
import ServiceForm from './pages/Services/Form';
import UserList from './pages/Users/List';
import ReceptionistList from './pages/Receptionists/List';
import CustomerProfileList from './pages/CustomerProfiles/List';
import AppointmentList from './pages/Appointments/List';
import PointSettings from './pages/PointSettings';
import MemberSettings from './pages/MemberSettings';
import TeethSettings from './pages/TeethSettings';

const App: React.FC = () => {
  return (
    <ConfigProvider locale={zhCN}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Layout />
                </PrivateRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="banners" element={<BannerList />} />
              <Route path="banners/create" element={<BannerForm />} />
              <Route path="banners/:id/edit" element={<BannerForm />} />
              <Route path="activities" element={<ActivityList />} />
              <Route path="activities/create" element={<ActivityForm />} />
              <Route path="activities/:id/edit" element={<ActivityForm />} />
              <Route path="stores" element={<StoreList />} />
              <Route path="stores/create" element={<StoreForm />} />
              <Route path="stores/:id/edit" element={<StoreForm />} />
              <Route path="doctors" element={<DoctorList />} />
              <Route path="doctors/create" element={<DoctorForm />} />
              <Route path="doctors/:id/edit" element={<DoctorForm />} />
              <Route path="services" element={<ServiceList />} />
              <Route path="services/create" element={<ServiceForm />} />
              <Route path="services/:id/edit" element={<ServiceForm />} />
              <Route path="users" element={<UserList />} />
              <Route path="receptionists" element={<ReceptionistList />} />
              <Route path="customer-profiles" element={<CustomerProfileList />} />
              <Route path="appointments" element={<AppointmentList />} />
              <Route path="point-settings" element={<PointSettings />} />
              <Route path="member-settings" element={<MemberSettings />} />
              <Route path="teeth-settings" element={<TeethSettings />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ConfigProvider>
  );
};

export default App;
