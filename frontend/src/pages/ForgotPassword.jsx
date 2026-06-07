import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { API_BASE } from '../context/AuthContext';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState(1); // 1 = request, 2 = verify
  const [mockCode, setMockCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const navigate = useNavigate();

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        setMockCode(data.mockOtp);
        setMessage(data.message);
        setStep(2);
      } else {
        setError(data.message || 'Failed to send OTP.');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message);
        setTimeout(() => {
          navigate('/signin');
        }, 1500);
      } else {
        setError(data.message || 'OTP verification failed.');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card animate-fade-in">
        <div className="auth-header">
          <h2 className="auth-title">Forgot Password</h2>
          <p className="auth-sub">Reset your Digitax account credentials securely.</p>
        </div>

        {error && (
          <div style={{ color: 'red', marginBottom: '16px', fontWeight: 'bold', textAlign: 'center' }}>
            ⚠️ {error}
          </div>
        )}
        {message && (
          <div style={{ color: '#10B981', marginBottom: '16px', fontWeight: 'bold', textAlign: 'center' }}>
            ✓ {message}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestOtp}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="e.g. client@digitax.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Sending Verification...' : 'Send Reset Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            {mockCode && (
              <div className="card-glass" style={{ marginBottom: '20px', padding: '16px', textAlign: 'center', borderColor: 'var(--color-primary)' }}>
                <span style={{ fontSize: '13px', color: 'var(--color-gray-text)' }}>Mock OTP Code sent:</span>
                <div style={{ fontSize: '24px', fontWeight: '800', letterSpacing: '2px', color: 'var(--color-primary)', marginTop: '8px' }}>
                  {mockCode}
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Verification Code (OTP)</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter 6-digit code"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Enter at least 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Updating Password...' : 'Verify & Reset Password'}
            </button>
          </form>
        )}

        <div className="auth-footer-link">
          Remember credentials?{' '}
          <Link to="/signin" className="auth-link-text">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
