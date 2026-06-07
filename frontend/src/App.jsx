import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AnnouncementBar from './components/AnnouncementBar';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import TaxTools from './pages/TaxTools';
import BusinessServices from './pages/BusinessServices';
import SaleTax from './pages/SaleTax';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import FilingWizard from './pages/FilingWizard';
import AdminDashboard from './pages/AdminDashboard';
import Reviews from './pages/Reviews';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';
import BlogList from './pages/BlogList';
import BlogDetail from './pages/BlogDetail';

// Styles
import './App.css';

// Client Protected Route Wrapper
const ClientRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="loader-container"><div className="loader"></div></div>;
  return isAuthenticated ? children : <Navigate to="/signin" replace />;
};

// Admin Protected Route Wrapper
const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();
  if (loading) return <div className="loader-container"><div className="loader"></div></div>;
  return isAuthenticated && user?.role === 'admin' ? children : <Navigate to="/signin" replace />;
};

function AppContent() {
  const { isAuthenticated } = useAuth();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Show website headers/footers only if not logged in */}
      {!isAuthenticated && <AnnouncementBar />}
      {!isAuthenticated && <Navbar />}

      {/* Core Page Content */}
      <div style={{ flexGrow: 1 }}>
        <Routes>
          {/* Public Views */}
          <Route path="/" element={<Home />} />
          <Route path="/tax-tools" element={<TaxTools />} />
          <Route path="/services" element={<BusinessServices />} />
          <Route path="/sales-tax" element={<SaleTax />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsConditions />} />
          <Route path="/blog" element={<BlogList />} />
          <Route path="/blog/:id" element={<BlogDetail />} />

          {/* Client Dashboard & Filing Wizard */}
          <Route 
            path="/dashboard" 
            element={
              <ClientRoute>
                <Dashboard />
              </ClientRoute>
            } 
          />
          <Route 
            path="/filing-wizard" 
            element={
              <ClientRoute>
                <FilingWizard />
              </ClientRoute>
            } 
          />

          {/* Admin Panel */}
          <Route 
            path="/admin" 
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            } 
          />

          {/* Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      {!isAuthenticated && <Footer />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
