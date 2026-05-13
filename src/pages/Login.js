import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CircularProgress } from '@mui/material';
import axios from 'axios';
import '../styles/Login.css';

const steps = ['Enter Phone Number', 'Verify OTP'];

// ── Vanguard fuel pump SVG icon ──────────────────────────────────────────────
const FuelPumpIcon = ({ size = 36, color = '#fff' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="3" width="10" height="18" rx="2" stroke={color} strokeWidth="1.8" fill="none"/>
        <rect x="5" y="5" width="6" height="4" rx="1" fill={color} opacity="0.5"/>
        <path d="M13 7h2a2 2 0 012 2v3a1 1 0 001 1h0a1 1 0 001-1V8l-2-2" stroke={color} strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M7 14h2" stroke={color} strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
);

const PersonIcon = ({ size = 28, color = '#6B7A2A' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="8" r="4" stroke={color} strokeWidth="1.8" fill="none"/>
        <path d="M4 20c0-4 3.582-7 8-7s8 3 8 7" stroke={color} strokeWidth="1.8" strokeLinecap="round" fill="none"/>
    </svg>
);

const DriverIcon = ({ size = 28, color = '#1B2A4A' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.8" fill="none"/>
        <circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.8" fill="none"/>
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke={color} strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
);

const AdminIcon = ({ size = 28, color = '#6B7A2A' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2l8 4v6c0 5-3.5 9.74-8 11-4.5-1.26-8-6-8-11V6l8-4z" stroke={color} strokeWidth="1.8" fill="none"/>
        <path d="M9 12l2 2 4-4" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

export default function Login() {
    const [activeStep, setActiveStep] = useState(0);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleOtpChange = (index, value) => {
        if (!/^\d?$/.test(value)) return;
        const next = [...otp];
        next[index] = value;
        setOtp(next);
        if (value && index < 5) {
            document.getElementById(`otp-${index + 1}`)?.focus();
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            document.getElementById(`otp-${index - 1}`)?.focus();
        }
    };

    const otpString = otp.join('');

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
        } catch {
            setError('Failed to send OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async () => {
        if (otpString.length !== 6) {
            setError('Please enter the complete 6-digit OTP');
            return;
        }
        setLoading(true);
        setError('');
        const result = await login(phoneNumber, otpString);
        if (result.success) {
            if (result.userType === 'CUSTOMER') navigate('/customer/dashboard');
            else if (result.userType === 'DRIVER') navigate('/driver/dashboard');
            else if (result.userType === 'ADMIN') navigate('/admin/dashboard');
        } else {
            setError('Invalid OTP. Please try again.');
        }
        setLoading(false);
    };

    return (
        <div className="login-root">
            {/* Left panel — brand */}
            <div className="login-brand-panel">
                <div className="login-brand-blob login-brand-blob-1" />
                <div className="login-brand-blob login-brand-blob-2" />
                <div className="login-brand-inner">
                    <div className="login-brand-icon-wrap">
                        <FuelPumpIcon size={44} color="#fff" />
                    </div>
                    <h1 className="login-brand-title">VANGUARD<br /><span>TECH ENERGY</span></h1>
                    <p className="login-brand-sub">Mobile Refueling &amp; Roadside Assistance</p>
                    <div className="login-brand-divider" />
                    <p className="login-brand-tagline">"Fueling your journey,<br />powering your progress."</p>
                </div>
            </div>

            {/* Right panel — form */}
            <div className="login-form-panel">
                <div className="login-form-wrap fade-in-up">

                    {/* Mobile logo (hidden on desktop) */}
                    <div className="login-mobile-logo">
                        <div className="login-brand-icon-wrap login-brand-icon-sm">
                            <FuelPumpIcon size={28} color="#fff" />
                        </div>
                        <div>
                            <div className="login-mobile-brand">VANGUARD TECH ENERGY</div>
                            <div className="login-mobile-sub">Mobile Refueling &amp; Roadside Assistance</div>
                        </div>
                    </div>

                    {/* Stepper */}
                    <div className="login-stepper">
                        {steps.map((label, i) => (
                            <React.Fragment key={label}>
                                <div className={`login-step ${activeStep === i ? 'login-step-active' : ''} ${activeStep > i ? 'login-step-done' : ''}`}>
                                    <div className="login-step-circle">
                                        {activeStep > i ? '✓' : i + 1}
                                    </div>
                                    <span className="login-step-label">{label}</span>
                                </div>
                                {i < steps.length - 1 && (
                                    <div className={`login-step-line ${activeStep > i ? 'login-step-line-done' : ''}`} />
                                )}
                            </React.Fragment>
                        ))}
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="login-error">
                            <span>⚠</span> {error}
                        </div>
                    )}

                    {/* Step 0 — Phone */}
                    {activeStep === 0 && (
                        <div className="login-step-content">
                            <h2 className="login-form-heading">Enter Phone Number</h2>
                            <p className="login-form-hint">We'll send a 6-digit code to verify your identity.</p>
                            <div className="login-field-wrap">
                                <label className="login-label">Phone Number</label>
                                <div className="login-input-row">
                                    <span className="login-input-prefix">🇿🇦</span>
                                    <input
                                        className="login-input"
                                        type="tel"
                                        placeholder="e.g. 0712345678"
                                        value={phoneNumber}
                                        onChange={e => setPhoneNumber(e.target.value)}
                                        disabled={loading}
                                        onKeyDown={e => e.key === 'Enter' && handleSendOTP()}
                                    />
                                </div>
                            </div>
                            <button className="login-btn-primary" onClick={handleSendOTP} disabled={loading}>
                                {loading ? <CircularProgress size={20} color="inherit" /> : <>Send OTP <span className="login-btn-arrow">→</span></>}
                            </button>
                        </div>
                    )}

                    {/* Step 1 — OTP */}
                    {activeStep === 1 && (
                        <div className="login-step-content">
                            <h2 className="login-form-heading">Enter OTP</h2>
                            <p className="login-form-hint">Enter the 6-digit code sent to <strong>{phoneNumber}</strong></p>

                            <div className="login-otp-row">
                                {otp.map((digit, i) => (
                                    <input
                                        key={i}
                                        id={`otp-${i}`}
                                        className={`login-otp-box ${digit ? 'login-otp-filled' : ''}`}
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={digit}
                                        onChange={e => handleOtpChange(i, e.target.value)}
                                        onKeyDown={e => handleOtpKeyDown(i, e)}
                                        disabled={loading}
                                    />
                                ))}
                            </div>
                            <p className="login-otp-hint">For testing, use <strong>123456</strong></p>

                            <button className="login-btn-primary" onClick={handleVerifyOTP} disabled={loading}>
                                {loading ? <CircularProgress size={20} color="inherit" /> : <>Verify &amp; Login <span className="login-btn-arrow">→</span></>}
                            </button>
                            <button className="login-btn-ghost" onClick={() => { setActiveStep(0); setOtp(['','','','','','']); setError(''); }} disabled={loading}>
                                ← Back to Phone Number
                            </button>
                        </div>
                    )}

                    {/* Demo accounts */}
                    <div className="login-demo-wrap">
                        <div className="login-demo-divider"><span>Demo accounts</span></div>
                        <div className="login-demo-cards">
                            <div className="login-demo-card" onClick={() => { setPhoneNumber('0712345670'); setActiveStep(0); }}>
                                <div className="login-demo-icon login-demo-icon-olive"><PersonIcon size={22} color="#fff" /></div>
                                <div>
                                    <div className="login-demo-role">Customer</div>
                                    <div className="login-demo-creds">Any phone number · OTP: <strong>123456</strong></div>
                                </div>
                            </div>
                            <div className="login-demo-card" onClick={() => { setPhoneNumber('0712345678'); setActiveStep(0); }}>
                                <div className="login-demo-icon login-demo-icon-navy"><DriverIcon size={22} color="#fff" /></div>
                                <div>
                                    <div className="login-demo-role">Driver</div>
                                    <div className="login-demo-creds">0712345678 · OTP: <strong>123456</strong></div>
                                </div>
                            </div>
                            <div className="login-demo-card" onClick={() => { setPhoneNumber('0712345679'); setActiveStep(0); }}>
                                <div className="login-demo-icon login-demo-icon-olive"><AdminIcon size={22} color="#fff" /></div>
                                <div>
                                    <div className="login-demo-role">Admin</div>
                                    <div className="login-demo-creds">0712345679 · OTP: <strong>123456</strong></div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
