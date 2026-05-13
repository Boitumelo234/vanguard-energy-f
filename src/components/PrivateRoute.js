import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ userType }) => {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading) {
        return <div>Loading...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }

    if (userType && user?.userType !== userType) {
        return <Navigate to={`/${user?.userType?.toLowerCase()}/dashboard`} />;
    }

    return <Outlet />;
};

export default PrivateRoute;
