import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(localStorage.getItem('token'));

    // Configure axios defaults
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
            delete axios.defaults.headers.common['Authorization'];
        }
    }, [token]);

    useEffect(() => {
        if (token) {
            const userData = localStorage.getItem('user');
            if (userData) {
                setUser(JSON.parse(userData));
            }
        }
        setLoading(false);
    }, [token]);

    const sendOTP = async (phoneNumber) => {
        try {
            const response = await axios.post('http://localhost:8080/api/auth/send-otp', { phoneNumber });
            return { success: true, otp: response.data.otp };
        } catch (error) {
            toast.error('Failed to send OTP');
            return { success: false };
        }
    };

    const login = async (phoneNumber, otp) => {
        try {
            const response = await axios.post('http://localhost:8080/api/auth/verify-otp', {
                phoneNumber,
                otp
            });

            const { token, userType, userId, phoneNumber: userPhone, name } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify({
                userId,
                userType,
                phoneNumber: userPhone,
                name
            }));

            setToken(token);
            setUser({ userId, userType, phoneNumber: userPhone, name });

            toast.success('Login successful!');
            return { success: true, userType };
        } catch (error) {
            toast.error(error.response?.data?.error || 'Login failed');
            return { success: false };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
        toast.success('Logged out successfully');
    };

    const value = {
        user,
        login,
        logout,
        sendOTP,
        isAuthenticated: !!token,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
