import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth, API_BASE } from '../context/AuthContext';

const Navbar = () => {
  const { user, signOut, isAuthenticated } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch logo from CMS
  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const res = await fetch(`${API_BASE}/cms/settings`);
        if (res.ok) {
          const data = await res.json();
          if (data?.logoUrl) {
            const url = data.logoUrl.startsWith('/uploads')
              ? `http://localhost:5000${data.logoUrl}`
              : data.logoUrl;
            setLogoUrl(url);
          }
        }
      } catch (_) {}
    };
    fetchLogo();
  }, []);

  const handleLogout = () => {
    signOut();
    setDrawerOpen(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: '/tax-tools', label: 'Tax Tools' },
    { to: '/services', label: 'Business Services' },
    { to: '/sales-tax', label: 'Sale Tax' },
    { to: '/#testimonials', label: 'Resources' },
  ];

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container navbar-container">
          {/* Logo */}
          <div className="navbar-logo-area" onClick={() => navigate('/')}>
            {logoUrl ? (
              <img
                src={logoUrl}
                alt="DIGITAX"
                style={{ height: '44px', width: '44px', borderRadius: '50%', objectFit: 'cover' }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            ) : (
              <div className="navbar-logo-circle">D</div>
            )}
            <span className="navbar-brand-name"><b>DIGITAX</b></span>
          </div>

          {/* Desktop Links */}
          <ul className="navbar-menu">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`navbar-link ${isActive(link.to) ? 'active' : ''}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Right Actions */}
          <div className="navbar-actions">
            {isAuthenticated ? (
              <>
                <Link
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  className="btn btn-secondary"
                  style={{ padding: '8px 18px', borderRadius: '30px', fontSize: '13px' }}
                >
                  {user.role === 'admin' ? '⚙️ Admin' : '📊 Dashboard'}
                </Link>
                <button onClick={handleLogout} className="btn btn-primary" style={{ padding: '8px 18px', borderRadius: '30px', fontSize: '13px' }}>
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/signin" className="btn btn-secondary" style={{ padding: '8px 20px', borderRadius: '30px', fontSize: '13px' }}>
                  Sign In
                </Link>
                <Link to="/signup" className="btn btn-primary" style={{ padding: '8px 20px', borderRadius: '30px', fontSize: '13px' }}>
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button className="navbar-hamburger" onClick={() => setDrawerOpen(true)} aria-label="Open menu">
            <span></span><span></span><span></span>
          </button>
        </div>
      </nav>

      {/* Overlay */}
      {drawerOpen && <div className="mobile-drawer-overlay" onClick={() => setDrawerOpen(false)} />}

      {/* Mobile Drawer */}
      <div className={`mobile-drawer ${drawerOpen ? 'open' : ''}`}>
        <div className="mobile-drawer-header">
          <div className="navbar-logo-area">
            {logoUrl ? (
              <img src={logoUrl} alt="DIGITAX" style={{ height: '36px', borderRadius: '50%' }} onError={(e) => { e.target.style.display = 'none'; }} />
            ) : (
              <div className="navbar-logo-circle" style={{ width: '36px', height: '36px', fontSize: '16px' }}>D</div>
            )}
            <span className="navbar-brand-name" style={{ fontSize: '18px' }}><b>DIGITAX</b></span>
          </div>
          <button className="mobile-drawer-close" onClick={() => setDrawerOpen(false)}>×</button>
        </div>

        <ul className="mobile-drawer-menu">
          {navLinks.map((link) => (
            <li key={link.to}>
              <Link to={link.to} className="mobile-drawer-link" onClick={() => setDrawerOpen(false)}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="mobile-drawer-actions">
          {isAuthenticated ? (
            <>
              <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="btn btn-secondary" onClick={() => setDrawerOpen(false)} style={{ width: '100%', textAlign: 'center' }}>
                {user.role === 'admin' ? 'Admin Panel' : 'Dashboard'}
              </Link>
              <button onClick={handleLogout} className="btn btn-primary" style={{ width: '100%' }}>Sign Out</button>
            </>
          ) : (
            <>
              <Link to="/signin" className="btn btn-secondary" onClick={() => setDrawerOpen(false)} style={{ width: '100%', textAlign: 'center' }}>Sign In</Link>
              <Link to="/signup" className="btn btn-primary" onClick={() => setDrawerOpen(false)} style={{ width: '100%', textAlign: 'center' }}>Get Started</Link>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default Navbar;
