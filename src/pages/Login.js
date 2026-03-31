import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Container,
    Box,
    TextField,
    Button,
    Typography,
    Paper,
    Stepper,
    Step,
    StepLabel,
    Alert,
    CircularProgress
} from '@mui/material';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import axios from 'axios';

const steps = ['Enter Phone Number', 'Verify OTP'];
// import toast from 'react-hot-toast';

function Login() {
    const [activeStep, setActiveStep] = useState(0);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    // Add this inside your Login component, before the return statement
    const getDemoAccounts = () => {
        return (
            <Box sx={{ mt: 3, p: 2, bgcolor: '#f5f5f5', borderRadius: 2 }}>
                <Typography variant="subtitle2" gutterBottom>Demo Accounts:</Typography>
                <Typography variant="caption" display="block">
                    • Customer: Any phone number + OTP: 123456
                </Typography>
                <Typography variant="caption" display="block">
                    • Driver: 0712345678 + OTP: 123456
                </Typography>
                <Typography variant="caption" display="block">
                    • Admin: 0712345679 + OTP: 123456
                </Typography>
            </Box>
        );
    };

// Add this after the login form:
    {getDemoAccounts()}

    const handleSendOTP = async () => {
        if (!phoneNumber || phoneNumber.length < 10) {
            setError('Please enter a valid phone number');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await axios.post('http://localhost:8080/api/auth/send-otp', { phoneNumber });
            setActiveStep(1);
            setError('');
        } catch (err) {
            setError('Failed to send OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async () => {
        if (!otp || otp.length !== 6) {
            setError('Please enter a valid 6-digit OTP');
            return;
        }

        setLoading(true);
        setError('');

        const result = await login(phoneNumber, otp);

        if (result.success) {
            if (result.userType === 'CUSTOMER') {
                navigate('/customer/dashboard');
            } else if (result.userType === 'DRIVER') {
                navigate('/driver/dashboard');
            } else if (result.userType === 'ADMIN') {
                navigate('/admin/dashboard');
            }
        } else {
            setError('Invalid OTP. Please try again.');
        }

        setLoading(false);
    };

    return (
        <Container component="main" maxWidth="xs">
            <Box
                sx={{
                    marginTop: 8,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                }}
            >
                <Paper elevation={3} sx={{ p: 4, width: '100%' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
                        <LocalGasStationIcon sx={{ fontSize: 60, color: '#FF6B00' }} />
                    </Box>
                    <Typography component="h1" variant="h4" align="center" gutterBottom>
                        Vanguard Tech Energy
                    </Typography>
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 4 }}>
                        Mobile Refueling & Roadside Assistance
                    </Typography>

                    <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                        {steps.map((label) => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>

                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    {activeStep === 0 ? (
                        <Box>
                            <TextField
                                fullWidth
                                label="Phone Number"
                                variant="outlined"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                placeholder="e.g., 0712345678"
                                disabled={loading}
                                sx={{ mb: 2 }}
                            />
                            <Button
                                fullWidth
                                variant="contained"
                                onClick={handleSendOTP}
                                disabled={loading}
                                sx={{ height: 48 }}
                            >
                                {loading ? <CircularProgress size={24} /> : 'Send OTP'}
                            </Button>
                        </Box>
                    ) : (
                        <Box>
                            <TextField
                                fullWidth
                                label="Enter OTP"
                                variant="outlined"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                placeholder="6-digit code"
                                disabled={loading}
                                sx={{ mb: 2 }}
                                helperText="For testing, use 123456"
                            />
                            <Button
                                fullWidth
                                variant="contained"
                                onClick={handleVerifyOTP}
                                disabled={loading}
                                sx={{ height: 48, mb: 1 }}
                            >
                                {loading ? <CircularProgress size={24} /> : 'Verify & Login'}
                            </Button>
                            <Button
                                fullWidth
                                variant="text"
                                onClick={() => {
                                    setActiveStep(0);
                                    setOtp('');
                                    setError('');
                                }}
                                disabled={loading}
                            >
                                Back to Phone Number
                            </Button>
                        </Box>
                    )}
                </Paper>

                <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: 'center' }}>
                    Demo accounts:<br />
                    Customer: Any phone number + OTP: 123456<br />
                    Driver: Use phone number "0712345678" + OTP: 123456<br />
                    Admin: Use phone number "0712345679" + OTP: 123456
                </Typography>
            </Box>
        </Container>
    );
}

export default Login;