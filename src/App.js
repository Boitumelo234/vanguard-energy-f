// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Welcome         from './pages/Welcome';
import Login           from './pages/Login';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import DriverDashboard   from './pages/driver/DriverDashboard';
import AdminDashboard    from './pages/admin/AdminDashboard';
import RequestService    from './pages/customer/RequestService';
import OrderHistory      from './pages/customer/OrderHistory';
import TrackOrder        from './pages/customer/TrackOrder';          // NEW
import JobAlerts         from './pages/driver/JobAlerts';
import Earnings          from './pages/driver/Earnings';

import './App.css';

// ─── Vanguard Tech Energy Theme ───────────────────────────────────────────────
const theme = createTheme({
  palette: {
    primary:    { main: '#6B7A2A', light: '#8a9a35', dark: '#4f5a1f', contrastText: '#ffffff' },
    secondary:  { main: '#1B2A4A', light: '#2a3f6e', dark: '#111c30', contrastText: '#ffffff' },
    warning:    { main: '#F5C518', contrastText: '#1B2A4A' },
    success:    { main: '#27ae60' },
    background: { default: '#f0efe8', paper: '#ffffff' },
    text:       { primary: '#1B2A4A', secondary: '#555f44' },
  },
  typography: {
    fontFamily: '"Barlow", "Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 900 },
    h2: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 800 },
    h3: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { fontWeight: 600, letterSpacing: '0.5px' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', borderRadius: '10px', fontWeight: 600, padding: '10px 22px' },
        containedPrimary: {
          background: 'linear-gradient(135deg, #6B7A2A, #8a9a35)',
          boxShadow: '0 4px 16px rgba(107,122,42,0.3)',
          '&:hover': { background: 'linear-gradient(135deg, #5a6823, #7a8a2e)', boxShadow: '0 6px 20px rgba(107,122,42,0.45)' },
        },
        containedSecondary: {
          background: 'linear-gradient(135deg, #1B2A4A, #2a3f6e)',
          '&:hover': { background: 'linear-gradient(135deg, #111c30, #1B2A4A)' },
        },
      },
    },
    MuiCard: { styleOverrides: { root: { borderRadius: '16px', boxShadow: '0 2px 12px rgba(27,42,74,0.08)' } } },
    MuiChip: { styleOverrides: { root: { borderRadius: '8px', fontWeight: 600 } } },
    MuiTextField: { styleOverrides: { root: { '& .MuiOutlinedInput-root': { borderRadius: '10px' } } } },
    MuiAppBar: { styleOverrides: { root: { background: 'linear-gradient(135deg, #1B2A4A, #2a3f6e)', boxShadow: '0 2px 16px rgba(27,42,74,0.2)' } } },
    MuiPaper: { styleOverrides: { root: { borderRadius: '12px' } } },
  },
});

function App() {
  return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <Router>
            <div className="App">
              <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 4000,
                    style: {
                      background: '#1B2A4A', color: '#fff',
                      borderRadius: '10px', fontFamily: 'Barlow, sans-serif', fontWeight: 500,
                    },
                    success: { iconTheme: { primary: '#6B7A2A', secondary: '#fff' } },
                    error:   { iconTheme: { primary: '#e74c3c', secondary: '#fff' } },
                  }}
              />

              <Routes>
                {/* Public */}
                <Route path="/"      element={<Welcome />} />
                <Route path="/login" element={<Login />} />

                {/* Customer */}
                <Route path="/customer" element={<PrivateRoute userType="CUSTOMER" />}>
                  <Route path="dashboard"       element={<CustomerDashboard />} />
                  <Route path="request"         element={<RequestService />} />
                  <Route path="history"         element={<OrderHistory />} />
                  <Route path="track/:requestId" element={<TrackOrder />} />
                </Route>

                {/* Driver */}
                <Route path="/driver" element={<PrivateRoute userType="DRIVER" />}>
                  <Route path="dashboard" element={<DriverDashboard />} />
                  <Route path="jobs"      element={<JobAlerts />} />
                  <Route path="earnings"  element={<Earnings />} />
                </Route>

                {/* Admin */}
                <Route path="/admin" element={<PrivateRoute userType="ADMIN" />}>
                  <Route path="dashboard" element={<AdminDashboard />} />
                </Route>

                {/* Catch-all */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </Router>
        </AuthProvider>
      </ThemeProvider>
  );
}

export default App;
