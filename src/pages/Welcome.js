import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Welcome.css';

const features = [
    {
        icon: '⛽',
        title: 'Mobile Refueling',
        desc: 'Reliable and efficient fuel delivered wherever you are.',
        img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&q=80',
    },
    {
        icon: '🛟',
        title: 'Roadside Assistance',
        desc: 'Fast and professional support when you need it most.',
        img: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=200&q=80',
    },
];

const reasons = [
    'Free delivery',
    'Quality fuels that increase machine operation times',
    'Fast turnaround: within 24 hours of order placement',
    'Competitive pricing',
];

export default function Welcome() {
    const navigate = useNavigate();
    const [visible, setVisible] = useState(false);
    const [dot, setDot] = useState(0);

    useEffect(() => {
        setTimeout(() => setVisible(true), 100);
        const interval = setInterval(() => setDot(d => (d + 1) % 3), 2500);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className={`welcome-root ${visible ? 'welcome-visible' : ''}`}>
            {/* Hero Section */}
            <div className="welcome-hero">
                <div className="welcome-hero-blob" />
                <div className="welcome-hero-content">
                    <div className="welcome-logo-row">
                        <div className="welcome-logo-shield">
                            <span className="welcome-logo-v">V</span>
                        </div>
                        <div className="welcome-logo-text">
                            <span className="welcome-logo-brand">VANGUARD</span>
                            <span className="welcome-logo-sub">ENERGY SOLUTIONS</span>
                        </div>
                    </div>

                    <div className="welcome-hero-img-wrap">
                        <img
                            src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80"
                            alt="Fuel nozzle"
                            className="welcome-hero-img"
                        />
                        <div className="welcome-hero-img-overlay" />
                    </div>
                </div>

                <div className="welcome-hero-text">
                    <p className="welcome-tagline-small">Welcome to</p>
                    <h1 className="welcome-title">
                        VANGUARD<br />
                        <span className="welcome-title-blue">TECH ENERGY</span>
                    </h1>
                    <div className="welcome-divider" />
                    <p className="welcome-subtitle">
                        Your trusted partner for<br />
                        mobile refueling and<br />
                        roadside assistance.
                    </p>
                </div>
            </div>

            {/* Services Section */}
            <div className="welcome-services">
                {features.map((f, i) => (
                    <div className="welcome-service-card" key={i}>
                        <div className="welcome-service-left">
                            <div className="welcome-service-icon">{f.icon}</div>
                            <div>
                                <h3 className="welcome-service-title">{f.title}</h3>
                                <p className="welcome-service-desc">{f.desc}</p>
                            </div>
                        </div>
                        <img src={f.img} alt={f.title} className="welcome-service-img" />
                    </div>
                ))}
            </div>

            {/* Why Section */}
            <div className="welcome-why">
                <h2 className="welcome-why-title">Why Choose Vanguard?</h2>
                <ul className="welcome-why-list">
                    {reasons.map((r, i) => (
                        <li key={i} className="welcome-why-item">
                            <span className="welcome-why-check">✓</span>
                            <span>{r}</span>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Quote Banner */}
            <div className="welcome-quote">
                <span className="welcome-quote-mark">"</span>
                <p>Fueling your journey,<br /><strong>powering your progress.</strong></p>
            </div>

            {/* Dots */}
            {/*<div className="welcome-dots">*/}
            {/*    {[0, 1, 2].map(i => (*/}
            {/*        <span key={i} className={`welcome-dot ${dot === i ? 'welcome-dot-active' : ''}`} />*/}
            {/*    ))}*/}
            {/*</div>*/}

            {/* CTA */}
            <div className="welcome-cta-wrap">
                <button className="welcome-cta-btn" onClick={() => navigate('/login')}>
                    Get Started <span className="welcome-cta-arrow">→</span>
                </button>
            </div>

            {/* Bottom wave */}
            <div className="welcome-wave" />
        </div>
    );
}
