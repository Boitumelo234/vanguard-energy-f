// Make sure your App.js has all these routes
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import CustomerDashboard from './pages/CustomerDashboard';
import DriverDashboard from './pages/DriverDashboard';
import AdminDashboard from './pages/AdminDashboard';
import RequestService from './pages/RequestService';
import OrderHistory from './pages/OrderHistory';
import JobAlerts from './pages/JobAlerts';
import Earnings from './pages/Earnings';
import './App.css';

const theme = createTheme({
  palette: {
    primary: {
      main: '#FF6B00',
      light: '#FF8C3E',
      dark: '#CC5500',
    },
    secondary: {
      main: '#2C3E50',
      light: '#34495E',
      dark: '#1A2632',
    },
    background: {
      default: '#F5F5F5',
      paper: '#FFFFFF',
    },
  },
  typography: {
    fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 600,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: '8px',
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        },
      },
    },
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
                      background: '#363636',
                      color: '#fff',
                    },
                  }}
              />
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/" element={<Navigate to="/login" />} />

                {/* Customer Routes */}
                <Route path="/customer" element={<PrivateRoute userType="CUSTOMER" />}>
                  <Route path="dashboard" element={<CustomerDashboard />} />
                  <Route path="request" element={<RequestService />} />
                  <Route path="history" element={<OrderHistory />} />
                </Route>

                {/* Driver Routes */}
                <Route path="/driver" element={<PrivateRoute userType="DRIVER" />}>
                  <Route path="dashboard" element={<DriverDashboard />} />
                  <Route path="jobs" element={<JobAlerts />} />
                  <Route path="earnings" element={<Earnings />} />
                </Route>

                {/* Admin Routes */}
                <Route path="/admin" element={<PrivateRoute userType="ADMIN" />}>
                  <Route path="dashboard" element={<AdminDashboard />} />
                </Route>
              </Routes>
            </div>
          </Router>
        </AuthProvider>
      </ThemeProvider>
  );
}

export default App;