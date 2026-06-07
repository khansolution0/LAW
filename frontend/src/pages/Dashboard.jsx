import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth, API_BASE } from '../context/AuthContext';

const Dashboard = () => {
  const { user, token, signOut } = useAuth();
  const [filings, setFilings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/signin');
      return;
    }

    const fetchMyFilings = async () => {
      try {
        const res = await fetch(`${API_BASE}/filing/my-filings`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setFilings(data);
        }
      } catch (err) {
        console.error('Failed to load user filings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyFilings();
  }, [token, navigate]);

  const cards = [
    { title: 'Personal Tax Filing', desc: 'File your FBR annual income tax return.', action: () => navigate('/filing-wizard'), isSoon: false, icon: '👤' },
    { title: 'Family Tax Filing', desc: 'Manage tax files for multiple dependents.', action: null, isSoon: true, icon: '👨‍👩‍👧‍👦' },
    { title: 'NTN Registration', desc: 'Acquire new National Tax Number instantly.', action: null, isSoon: true, icon: '🆔' },
    { title: 'IRIS Profile Update', desc: 'Modify FBR portal email, mobile & address.', action: null, isSoon: true, icon: '🔄' },
    { title: 'Business Incorporation', desc: 'Register SECP single-member or private limiteds.', action: null, isSoon: true, icon: '🏢' },
    { title: 'GST Registration', desc: 'Get sales tax registrations PRA/SRB/FBR.', action: null, isSoon: true, icon: '📈' },
    { title: 'Service Charges', desc: 'View complete pricelist for tax consulting.', action: () => navigate('/services'), isSoon: false, icon: '💰' },
    { title: 'Salary Tax Calculator', desc: 'Check monthly salary slab deductions.', action: () => navigate('/tax-tools'), isSoon: false, icon: '🧮' },
    { title: 'FBR Tax FAQ', desc: 'Find quick solutions for FBR related queries.', action: () => navigate('/sales-tax'), isSoon: false, icon: '❓' },
    { title: 'Blog & Updates', desc: 'Read news about latest finance acts & slabs.', action: null, isSoon: true, icon: '📰' },
    { title: 'Videos & Guides', desc: 'Watch visual walkthroughs for IRIS portals.', action: null, isSoon: true, icon: '🎥' }
  ];

  const getStatusClass = (status) => {
    if (status === 'Completed') return 'badge-status completed';
    if (status === 'Under Review') return 'badge-status review';
    return 'badge-status pending';
  };

  const handleDownloadPDF = async (filingId, year) => {
    try {
      const res = await fetch(`${API_BASE}/filing/${filingId}/pdf`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Digitax_Assessment_${year}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else {
        alert('Failed to download PDF assessment');
      }
    } catch (err) {
      console.error('PDF download error:', err);
    }
  };

  if (!user) return null;

  return (
    <div className="container section-padding animate-fade-in">
      {/* Premium Dashboard Navigation */}
      <div className="dashboard-navbar" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 24px',
        background: '#ffffff',
        borderBottom: '1px solid var(--color-light-bg)',
        boxShadow: 'var(--shadow-sm)',
        marginBottom: '35px',
        borderRadius: 'var(--border-radius-sm)',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="navbar-logo-circle" style={{ width: '36px', height: '36px', fontSize: '16px' }}>D</div>
          <span className="navbar-brand-name" style={{ fontSize: '18px' }}><b>DIGITAX CLIENT PORTAL</b></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '14px', color: 'var(--color-gray-text)', fontWeight: '600' }}>
            Logged in as: <span style={{ color: 'var(--color-primary)' }}>{user.name}</span>
          </span>
          <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '13px' }} onClick={() => signOut()}>Sign Out</button>
        </div>
      </div>

      {/* Profile Details Panel */}
      <div className="card-glass" style={{
        padding: '28px',
        marginBottom: '40px',
        background: 'linear-gradient(135deg, #ffffff 0%, var(--color-light-bg) 100%)',
        border: '1px solid rgba(26, 86, 160, 0.15)',
        boxShadow: 'var(--shadow-md)',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '24px',
        alignItems: 'center'
      }}>
        <div>
          <h3 style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--color-primary-dark)', letterSpacing: '1px', marginBottom: '8px' }}>Filer Identity Details</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div className="dashboard-user-avatar" style={{ width: '60px', height: '60px', fontSize: '24px', flexShrink: 0 }}>
              {user.name ? user.name.charAt(0).toUpperCase() : 'C'}
            </div>
            <div>
              <h4 style={{ fontSize: '18px', margin: 0, color: 'var(--color-primary-dark)' }}>{user.name}</h4>
              <span className="coming-soon-badge" style={{ backgroundColor: '#10B981', color: '#fff', marginTop: '4px', display: 'inline-block' }}>✓ Verified Taxpayer</span>
            </div>
          </div>
        </div>
        <div>
          <div style={{ marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--color-gray-text)' }}>EMAIL ADDRESS</span>
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#333' }}>{user.email}</div>
          </div>
          <div>
            <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--color-gray-text)' }}>MOBILE NUMBER</span>
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#333' }}>{user.mobile || 'N/A'}</div>
          </div>
        </div>
        <div>
          <div style={{ marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--color-gray-text)' }}>CNIC CARD NUMBER</span>
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#333', letterSpacing: '0.5px' }}>{user.cnic || 'N/A'}</div>
          </div>
          <div>
            <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--color-gray-text)' }}>PORTAL STATUS</span>
            <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--color-primary-dark)' }}>Active Client Session</div>
          </div>
        </div>
      </div>

      {/* Main Service Cards Section */}
      <h2 style={{ fontSize: '26px', marginBottom: '24px' }}>Services Portal</h2>
      <div className="dashboard-grid" style={{ marginBottom: '60px' }}>
        {cards.map((card, idx) => (
          <div 
            key={idx} 
            className={`dashboard-card ${card.isSoon ? 'disabled' : ''}`}
            onClick={card.action && !card.isSoon ? card.action : undefined}
          >
            <div>
              <div className="dashboard-card-icon">{card.icon}</div>
              <h3 className="dashboard-card-title">
                {card.title}{' '}
                {card.isSoon && <span className="coming-soon-badge" style={{ marginLeft: '8px' }}>Coming Soon</span>}
              </h3>
              <p className="dashboard-card-desc">{card.desc}</p>
            </div>
            {!card.isSoon && card.action && (
              <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--color-primary)' }}>
                Access Portal →
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Personal Filings History Section */}
      <h2 style={{ fontSize: '26px', marginBottom: '20px' }}>My Tax Return Filings</h2>
      {loading ? (
        <div className="loader-container"><div className="loader"></div></div>
      ) : (
        <div className="admin-table-container">
          {filings.length > 0 ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Filing Year</th>
                  <th>Occupational Category</th>
                  <th>Submission Date</th>
                  <th>Review Status</th>
                  <th>Assessment Document</th>
                </tr>
              </thead>
              <tbody>
                {filings.map((filing) => (
                  <tr key={filing._id}>
                    <td><strong>{filing.year}</strong></td>
                    <td>{filing.personalInfo?.occupation || 'N/A'}</td>
                    <td>{new Date(filing.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span className={getStatusClass(filing.status)}>
                        {filing.status}
                      </span>
                    </td>
                    <td>
                      <button 
                        onClick={() => handleDownloadPDF(filing._id, filing.year)} 
                        className="btn btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        📄 Download PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-gray-text)' }}>
              <p>You haven't filed any returns yet. Click on <strong>Personal Tax Filing</strong> above to get started.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
