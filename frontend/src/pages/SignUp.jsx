import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SignUp = () => {
  const { signUp, signInWithGoogle, error: authError, loading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [cnic, setCnic] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleGoogleSignIn = async () => {
    setError(null);
    const success = await signInWithGoogle('Google Client', 'google.client@digitax.com');
    if (success) {
      navigate('/dashboard');
    }
  };

  const handleCnicChange = (value) => {
    // Format CNIC: XXXXX-XXXXXXX-X
    const cleaned = value.replace(/\D/g, '');
    let formatted = cleaned;
    if (cleaned.length > 5) {
      formatted = `${cleaned.slice(0, 5)}-${cleaned.slice(5)}`;
    }
    if (cleaned.length > 12) {
      formatted = `${cleaned.slice(0, 5)}-${cleaned.slice(5, 12)}-${cleaned.slice(12, 13)}`;
    }
    setCnic(formatted.slice(0, 15));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!name || !email || !cnic || !mobile || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (cnic.length !== 15) {
      setError('Invalid CNIC format. Must be XXXXX-XXXXXXX-X');
      return;
    }

    const success = await signUp(name, email, password, cnic, mobile);
    if (success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card animate-fade-in">
        <div className="auth-header">
          <h2 className="auth-title">Create Account</h2>
          <p className="auth-sub">Register now to start filing your annual FBR tax returns.</p>
        </div>

        {error && (
          <div style={{ color: 'red', marginBottom: '16px', fontWeight: 'bold', textAlign: 'center' }}>
            ⚠️ {error}
          </div>
        )}
        {authError && (
          <div style={{ color: 'red', marginBottom: '16px', fontWeight: 'bold', textAlign: 'center' }}>
            ⚠️ {authError}
          </div>
        )}

        <button 
          type="button" 
          onClick={handleGoogleSignIn} 
          className="btn btn-secondary btn-google"
          style={{ 
            width: '100%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: '12px', 
            backgroundColor: '#ffffff', 
            color: '#333333', 
            border: '1px solid #d1d5db', 
            marginBottom: '20px',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
          }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" style={{ marginRight: '6px' }}>
            <path fill="#4285F4" d="M17.64 9.2c0-.63-.06-1.25-.16-1.84H9v3.47h4.84c-.21 1.12-.84 2.07-1.79 2.7v2.24h2.9c1.69-1.55 2.69-3.85 2.69-6.57z"/>
            <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.23l-2.9-2.24c-.8.54-1.84.87-3.06.87-2.35 0-4.34-1.58-5.05-3.7H.92v2.3C2.4 15.93 5.48 18 9 18z"/>
            <path fill="#FBBC05" d="M3.95 10.7c-.18-.54-.28-1.12-.28-1.7s.1-1.16.28-1.7V5H.92C.33 6.18 0 7.55 0 9s.33 2.82.92 4l3.03-2.3z"/>
            <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35L15 2.3C13.46.94 11.42 0 9 0 5.48 0 2.4 2.07.92 5.07l3.03 2.3c.71-2.12 2.7-3.7 5.05-3.7z"/>
          </svg>
          Sign Up with Google
        </button>

        <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0', color: '#ccc' }}>
          <hr style={{ flexGrow: 1, border: 'none', borderTop: '1px solid #e5e7eb' }} />
          <span style={{ padding: '0 12px', fontSize: '12px', color: '#9ca3af', fontWeight: '600' }}>OR</span>
          <hr style={{ flexGrow: 1, border: 'none', borderTop: '1px solid #e5e7eb' }} />
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Muhammad Ali"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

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

          <div className="form-group">
            <label className="form-label">CNIC Number</label>
            <input
              type="text"
              className="form-control"
              placeholder="xxxxx-xxxxxxx-x"
              value={cnic}
              onChange={(e) => handleCnicChange(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mobile Number</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 03217654321"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-footer-link">
          Already have an account?{' '}
          <Link to="/signin" className="auth-link-text">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
