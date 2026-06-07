import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE } from '../context/AuthContext';

const Footer = () => {
  const [settings, setSettings] = useState({
    logoUrl: '',
    contactPhone: '+92 300 1234567',
    contactWhatsApp: '923001234567',
    contactEmail: 'support@digitax.pk',
    contactAddress: 'Office 402, 4th Floor, Tech Hub Center, Gulberg III, Lahore, Pakistan',
    mapLat: '31.5204',
    mapLng: '74.3587',
    mapZoom: '15',
    socialLinks: {
      facebook: 'https://facebook.com/digitax',
      youtube: 'https://youtube.com/digitax',
      twitter: 'https://twitter.com/digitax',
      linkedin: 'https://linkedin.com/company/digitax',
      whatsapp: 'https://wa.me/923001234567'
    }
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch(`${API_BASE}/cms/settings`);
        if (res.ok) {
          const data = await res.json();
          if (data) {
            setSettings(prev => ({
              ...prev,
              ...data,
              socialLinks: data.socialLinks ? { ...prev.socialLinks, ...data.socialLinks } : prev.socialLinks
            }));
          }
        }
      } catch (err) {
        console.error('Footer settings fetch error:', err);
      }
    };
    fetchSettings();
  }, []);

  const logoSrc = settings.logoUrl
    ? (settings.logoUrl.startsWith('/uploads') ? `http://localhost:5000${settings.logoUrl}` : settings.logoUrl)
    : '';

  const mapSrc = `https://maps.google.com/maps?q=${settings.mapLat},${settings.mapLng}&z=${settings.mapZoom}&output=embed`;

  const socialIcons = [
    {
      key: 'facebook', label: 'Facebook',
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>
    },
    {
      key: 'youtube', label: 'YouTube',
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M22.54 6.42a2.78 2.78 0 00-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 001.46 6.42 29 29 0 001 12a29 29 0 00.46 5.58A2.78 2.78 0 003.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 001.95-1.95A29 29 0 0023 12a29 29 0 00-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/></svg>
    },
    {
      key: 'twitter', label: 'X (Twitter)',
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
    },
    {
      key: 'linkedin', label: 'LinkedIn',
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>
    },
    {
      key: 'whatsapp', label: 'WhatsApp',
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
    },
  ];

  return (
    <footer className="footer">
      {/* Main Footer Grid */}
      <div className="container footer-grid">
        {/* Column 1: Brand */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            {logoSrc ? (
              <img
                src={logoSrc}
                alt="DIGITAX Logo"
                style={{ height: '48px', width: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.2)' }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            ) : (
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '900', fontSize: '20px' }}>D</div>
            )}
            <div>
              <div style={{ fontSize: '20px', fontWeight: '900', color: '#fff', letterSpacing: '1px' }}>DIGITAX</div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.5px' }}>Your Digital Tax Advisor</div>
            </div>
          </div>
          <p style={{ fontSize: '13px', lineHeight: '1.7', color: 'rgba(255,255,255,0.6)', marginBottom: '24px', maxWidth: '260px' }}>
            Pakistan's leading digital tax advisory platform. File FBR returns, register NTN, GST, and company incorporation — all handled by certified professionals.
          </p>
          {/* Social Icons */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {socialIcons.map(({ key, label, icon }) =>
              settings.socialLinks?.[key] ? (
                <a
                  key={key}
                  href={settings.socialLinks[key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={label}
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'rgba(255,255,255,0.8)',
                    transition: 'all 0.3s ease',
                    textDecoration: 'none',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-primary)'; e.currentTarget.style.borderColor = 'var(--color-primary)'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; e.currentTarget.style.color = 'rgba(255,255,255,0.8)'; e.currentTarget.style.transform = 'none'; }}
                >
                  {icon}
                </a>
              ) : null
            )}
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div>
          <h3 className="footer-col-title">Quick Links</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {[
              { to: '/', label: 'Home' },
              { to: '/services', label: 'Business Services' },
              { to: '/tax-tools', label: 'Tax Calculator' },
              { to: '/sales-tax', label: 'Sale Tax' },
              { to: '/signin', label: 'Client Login' },
              { to: '/signup', label: 'Register Now' },
            ].map(({ to, label }) => (
              <li key={to} style={{ marginBottom: '10px' }}>
                <Link to={to} style={{ color: 'rgba(255,255,255,0.65)', fontSize: '13px', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', transition: 'color 0.2s' }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = '#fff'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255,255,255,0.65)'; }}
                >
                  <span style={{ color: 'var(--color-primary)', fontSize: '16px' }}>›</span>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Contact */}
        <div>
          <h3 className="footer-col-title">Contact Us</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { icon: '📍', text: settings.contactAddress },
              { icon: '📞', text: settings.contactPhone },
              { icon: '✉️', text: settings.contactEmail },
              { icon: '💬', text: `wa.me/${settings.contactWhatsApp}` },
            ].map(({ icon, text }) => (
              <div key={icon} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '16px', flexShrink: 0, marginTop: '2px' }}>{icon}</span>
                <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.65)', lineHeight: '1.5' }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Column 4: Google Map */}
        <div>
          <h3 className="footer-col-title">Our Location</h3>
          <div style={{ borderRadius: '12px', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.1)', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
            <iframe
              title="DIGITAX Office Location"
              src={mapSrc}
              width="100%"
              height="200"
              style={{ border: 'none', display: 'block' }}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '8px', textAlign: 'center' }}>
            📍 {settings.contactAddress?.split(',')[0]}
          </p>
        </div>
      </div>

      {/* Footer Bottom Bar */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: '40px' }}>
        <div className="container footer-bottom">
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
            © {new Date().getFullYear()} <strong style={{ color: 'rgba(255,255,255,0.7)' }}>DIGITAX</strong> — Your Digital Tax Advisor. All rights reserved.
          </p>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', display: 'flex', gap: '16px' }}>
            <Link to="/" style={{ color: 'rgba(255,255,255,0.4)', textDecoration: 'none' }}>Privacy Policy</Link>
            <Link to="/" style={{ color: 'rgba(255,255,255,0.4)', textDecoration: 'none' }}>Terms of Service</Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
