import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { API_BASE } from '../context/AuthContext';

// Helper: fix image URLs so /uploads/ paths work
const imgUrl = (src, fallback = '') => {
  if (!src) return fallback;
  if (src.startsWith('http')) return src;
  if (src.startsWith('/uploads')) return `http://localhost:5000${src}`;
  return src;
};

// Default fallback images
const FALLBACKS = {
  hero: '/media__1780831087631.png',
  products: '/media__1780831116873.png',
  testimonials: '/media__1780831143415.png',
  team: '/media__1780831178546.png',
  blog: '/media__1780830896980.png',
  person: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80',
  gallery: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&q=80',
};

const Home = () => {
  const navigate = useNavigate();

  // CMS State
  const [settings, setSettings] = useState({
    heroTitle: 'File Your Taxes — Just in 6 Minutes!',
    heroSubtitle: "Simplify your annual income tax returns with Pakistan's leading digital tax advisor. Handled securely by FBR-certified professionals.",
    heroImage: FALLBACKS.hero,
    brandName: 'DIGITAX',
    logoUrl: '/digitax-logo.png',
    contactPhone: '+92 300 1234567',
    contactWhatsApp: '923001234567',
    secPopularProductsImage: FALLBACKS.products,
    secTestimonialsImage: FALLBACKS.testimonials,
    secTeamImage: FALLBACKS.team,
    secBlogImage: FALLBACKS.blog,
  });
  const [partners, setPartners] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [team, setTeam] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [services, setServices] = useState([]);

  // UI State
  const [salary, setSalary] = useState('');
  const [year, setYear] = useState('2025-2026');
  const [calcLoading, setCalcLoading] = useState(false);
  const [calcResult, setCalcResult] = useState(null);
  const [calcError, setCalcError] = useState(null);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [showAllTestimonials, setShowAllTestimonials] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const [notifIdx, setNotifIdx] = useState(0);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [activeReviewIdx, setActiveReviewIdx] = useState(0);

  const teamTrackRef = useRef(null);

  const notifications = [
    { name: 'Muhammad Ali in Lahore', action: 'filed Income Tax Return', time: '3 sec ago' },
    { name: 'Ayesha Khan in Karachi', action: 'registered new NTN Profile', time: '12 sec ago' },
    { name: 'Zainab Ahmed in Islamabad', action: 'filed FBR Sales Tax Return', time: '5 sec ago' },
    { name: 'Bilal Siddiqui in Faisalabad', action: 'completed SECP filing', time: '8 sec ago' },
    { name: '184 taxpayers', action: 'calculating tax liability live', time: 'LIVE' },
  ];

  // Auto timers
  useEffect(() => {
    const v = setInterval(() => setNotifIdx(p => (p + 1) % notifications.length), 5000);
    const b = setInterval(() => setBannerIdx(p => (p + 1) % 3), 4000);
    const t = setInterval(() => {
      const limit = testimonials.length > 0 ? testimonials.length : 3;
      setActiveReviewIdx(p => (p + 1) % limit);
    }, 4500);
    return () => { clearInterval(v); clearInterval(b); clearInterval(t); };
  }, [testimonials]);

  // Fetch CMS Data
  useEffect(() => {
    const load = async () => {
      try {
        const [s, p, t, tm, g, f, bl, sv] = await Promise.all([
          fetch(`${API_BASE}/cms/settings`),
          fetch(`${API_BASE}/cms/partners`),
          fetch(`${API_BASE}/cms/testimonials`),
          fetch(`${API_BASE}/cms/team`),
          fetch(`${API_BASE}/cms/gallery`),
          fetch(`${API_BASE}/cms/faqs`),
          fetch(`${API_BASE}/cms/blogs`),
          fetch(`${API_BASE}/services`),
        ]);
        if (s.ok) { const d = await s.json(); if (d) setSettings(prev => ({ ...prev, ...d })); }
        if (p.ok) setPartners(await p.json());
        if (t.ok) setTestimonials(await t.json());
        if (tm.ok) setTeam(await tm.json());
        if (g.ok) setGallery(await g.json());
        if (f.ok) setFaqs(await f.json());
        if (bl.ok) setBlogs(await bl.json());
        if (sv.ok) setServices(await sv.json());
      } catch (e) { console.error('CMS load error:', e); }
    };
    load();
  }, []);

  // Calculator
  const handleCalculate = async (e) => {
    e.preventDefault();
    if (!salary || isNaN(salary) || salary <= 0) { setCalcError('Please enter a valid monthly salary.'); return; }
    setCalcError(null); setCalcLoading(true);
    try {
      const res = await fetch(`${API_BASE}/calculator/calculate`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ salary: parseFloat(salary), year }),
      });
      const data = await res.json();
      if (res.ok) setCalcResult(data);
      else setCalcError(data.message || 'Calculation failed');
    } catch { setCalcError('Connection failed. Try again.'); }
    finally { setCalcLoading(false); }
  };

  const scrollTeam = (dir) => {
    if (teamTrackRef.current) teamTrackRef.current.scrollBy({ left: dir === 'left' ? -300 : 300, behavior: 'smooth' });
  };

  const popularServices = services.length > 0 ? services.slice(0, 3) : [
    { _id: 'svc-1', name: 'Individual NTN Registration', description: 'Register your Individual NTN in 3 simple steps. Register, Upload, Pay.', price: 1500 },
    { _id: 'svc-2', name: 'Tax Filing / Annual Return', description: 'No appointments needed. File your FBR tax return within minutes.', price: 2500, highlight: true },
    { _id: 'svc-3', name: 'Sales Tax Registration', description: 'GST Registration was never this easy. Register your sales tax now.', price: 8500 },
  ];

  const defaultGallery = [
    { _id: 'g1', url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400&q=80', caption: 'FBR Consultation Seminar' },
    { _id: 'g2', url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&q=80', caption: 'Corporate Business Launch' },
    { _id: 'g3', url: 'https://images.unsplash.com/photo-1531538606174-0f90ff5dce83?w=400&q=80', caption: 'Team Workshop' },
    { _id: 'g4', url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=80', caption: 'Annual Client Meetup' },
    { _id: 'g5', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&q=80', caption: 'Office View' },
    { _id: 'g6', url: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&q=80', caption: 'Tax Advisory Session' },
  ];

  const displayGallery = gallery.length > 0 ? gallery : defaultGallery;

  const defaultTeam = [
    { _id: 'tm1', name: 'Imama Siddiqui', designation: 'Manager Digital Tax', photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=80' },
    { _id: 'tm2', name: 'Bilal Siddiqui', designation: 'Senior Tax Advisor & Founder', photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&q=80' },
    { _id: 'tm3', name: 'Sarah Qureshi', designation: 'Corporate Legal Consultant', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80' },
    { _id: 'tm4', name: 'Haris Mehmood', designation: 'FBR Audit Specialist', photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&q=80' },
    { _id: 'tm5', name: 'Zara Malik', designation: 'GST Registration Expert', photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80' },
  ];

  const displayTeam = team.length > 0 ? team : defaultTeam;

  const defaultTestimonials = [
    { _id: 't1', name: 'Muhammad Umair Umer', text: 'A great service to deal with FBR issues. Staff is very cooperative and responds quickly.', rating: 5, photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80' },
    { _id: 't2', name: 'Rizwan Muhammad', text: 'I was struggling in tax filing, Digitax helped me through the process. Highly professional and competent.', rating: 5, photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80' },
    { _id: 't3', name: 'Mamoon Javaid', text: 'My experience has been quite good so far. They focus on customer satisfaction.', rating: 5, photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80' },
  ];

  const displayTestimonials = testimonials.length > 0 ? testimonials : defaultTestimonials;

  return (
    <div className="animate-fade-in">

      {/* ═══════════════════════════════════════════════════════
          SECTION 1: HERO
      ═══════════════════════════════════════════════════════ */}
      <header className="hero-section hero-clean-layout">
        {/* Background shape */}
        <div className="hero-bg-shape" />

        <div className="container hero-grid">
          {/* Left: Text */}
          <div className="hero-content">
            <h1 className="hero-title">{settings.heroTitle ? settings.heroTitle.replace(/—/g, '') : ''}</h1>
            <p className="hero-subtitle">{settings.heroSubtitle}</p>

            <div className="hero-cta-row">
              <Link to="/signup" className="btn btn-primary hero-btn-primary">
                FILE NOW — FREE
              </Link>
              <Link to="/tax-tools" className="btn hero-btn-outline">
                🧮 Calculate Tax
              </Link>
            </div>
            
            <p style={{ fontSize: '13.5px', color: 'var(--color-gray-text)', marginTop: '20px' }}>
              💡 <i>Need custom legal assistance? Our certified advisors are ready to coordinate FBR &amp; SECP filings.</i>
            </p>
          </div>

          {/* Right: Image */}
          <div className="hero-image-wrapper hero-image-wrapper-large">
            <div className="hero-image-glow" />
            <div className="hero-image-card">
              <img
                src={imgUrl(settings.heroImage, FALLBACKS.hero)}
                alt="Tax Filing with DIGITAX"
                className="hero-img"
                onError={(e) => { e.target.src = FALLBACKS.hero; }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════
          SECTION 2: ROTATING BANNER CAROUSEL
      ═══════════════════════════════════════════════════════ */}
      <section className="banner-carousel-section">
        <div className="container">
          <div className="banner-carousel-track" style={{ position: 'relative', height: '260px', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 20px 60px rgba(13,59,122,0.25)' }}>
            {[
              { title: 'Individual NTN & Tax Return Filing', subtitle: 'Register your NTN in minutes and ensure FBR compliance instantly.', img: imgUrl(settings.secPopularProductsImage, FALLBACKS.products), link: '/signup' },
              { title: 'Corporate Sales Tax (GST) Declarations', subtitle: 'Register your STRN and coordinate monthly invoices with PRA/SRB.', img: imgUrl(settings.secBlogImage, FALLBACKS.blog), link: '/services' },
              { title: 'SECP Business Incorporation', subtitle: 'Establish private limited companies or sole proprietor status efficiently.', img: imgUrl(settings.secTeamImage, FALLBACKS.team), link: '/services' },
            ].map((slide, idx) => (
              <div
                key={idx}
                style={{
                  position: 'absolute', inset: 0,
                  opacity: idx === bannerIdx ? 1 : 0,
                  transition: 'opacity 1.2s ease-in-out',
                  zIndex: idx === bannerIdx ? 2 : 1,
                }}
              >
                <img src={slide.img} alt={slide.title} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = FALLBACKS.products; }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(13,59,122,0.95) 0%, rgba(26,86,160,0.8) 45%, transparent 100%)' }} />
                <div style={{ position: 'relative', zIndex: 3, padding: '0 50px', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: '55%' }}>
                  <span style={{ fontSize: '11px', fontWeight: '800', color: '#93C5FD', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '10px' }}>FEATURED SERVICE</span>
                  <h3 style={{ fontSize: '24px', fontWeight: '800', color: '#fff', margin: '0 0 10px', lineHeight: '1.3' }}>{slide.title}</h3>
                  <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)', margin: '0 0 20px', lineHeight: '1.6' }}>{slide.subtitle}</p>
                  <Link to={slide.link} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#fff', color: '#0D3B7A', padding: '10px 22px', borderRadius: '25px', fontWeight: '700', fontSize: '13px', textDecoration: 'none', width: 'fit-content', transition: 'all 0.3s' }}>
                    Start Filing Now →
                  </Link>
                </div>
              </div>
            ))}
            {/* Dots */}
            <div style={{ position: 'absolute', bottom: '18px', left: '50px', zIndex: 10, display: 'flex', gap: '8px' }}>
              {[0, 1, 2].map(i => (
                <button key={i} onClick={() => setBannerIdx(i)} style={{ width: i === bannerIdx ? '24px' : '8px', height: '8px', borderRadius: '4px', border: 'none', background: i === bannerIdx ? '#fff' : 'rgba(255,255,255,0.4)', cursor: 'pointer', transition: 'all 0.3s', padding: 0 }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 3: INCOME TAX CALCULATOR
      ═══════════════════════════════════════════════════════ */}
      <section className="section-padding" style={{ background: '#fff' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <span className="section-badge">🧮 FREE TOOL</span>
            <h2 className="section-title">Income Tax Calculator Pakistan</h2>
            <p className="section-sub">Calculate your monthly and annual tax liability based on the latest FBR slabs.</p>
          </div>

          <div className="calculator-card card-glass">
            <form onSubmit={handleCalculate}>
              <div className="calc-grid">
                <div className="form-group">
                  <label className="form-label">Monthly Gross Income (PKR)</label>
                  <input type="number" className="form-control" placeholder="e.g. 150,000" value={salary} onChange={(e) => setSalary(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Tax Assessment Year</label>
                  <select className="form-control" value={year} onChange={(e) => setYear(e.target.value)}>
                    {['2025-2026','2024-2025','2023-24','2022-2023','2021-2022','2020-2021','2019-2020','2018-2019','2017-2018'].map(y => (
                      <option key={y} value={y}>{y}{y === '2025-2026' ? ' (Latest)' : ''}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="text-center">
                <button type="submit" className="btn btn-primary" style={{ padding: '14px 40px', borderRadius: '30px', fontSize: '15px' }} disabled={calcLoading}>
                  {calcLoading ? '⏳ Calculating...' : '🧮 Calculate My Tax'}
                </button>
              </div>
            </form>

            {calcError && <div className="calc-error">⚠️ {calcError}</div>}

            {calcResult && (
              <div className="results-card">
                <h3 className="results-title">Tax Breakdown — {year}</h3>
                <div className="results-grid">
                  {[
                    { label: 'Monthly Tax Deduction', val: `PKR ${calcResult.monthlyTax?.toLocaleString()}`, highlight: false },
                    { label: 'Monthly Take-Home', val: `PKR ${calcResult.monthlySalaryAfterTax?.toLocaleString()}`, highlight: true },
                    { label: 'Annual Tax Liability', val: `PKR ${calcResult.annualTax?.toLocaleString()}`, highlight: false },
                    { label: 'Gross Annual Salary', val: `PKR ${calcResult.annualSalary?.toLocaleString()}`, highlight: false },
                  ].map(({ label, val, highlight }) => (
                    <div key={label} className={`result-item ${highlight ? 'highlight' : ''}`}>
                      <div className="result-label">{label}</div>
                      <div className={`result-value ${highlight ? 'net' : ''}`}>{val}</div>
                    </div>
                  ))}
                </div>
                {calcResult.slabInfo && (
                  <div className="slab-info-text">
                    📊 Applied slab: {calcResult.slabInfo.rate}% on income exceeding PKR {calcResult.slabInfo.min?.toLocaleString()}
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 4: PARTNERS & COLLABORATORS
      ═══════════════════════════════════════════════════════ */}
      <section className="section-padding" style={{ background: '#ffffff', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <span className="section-badge">🤝 INTEGRATIONS</span>
            <h2 className="section-title">Our Collaborators &amp; Partners</h2>
            <p className="section-sub">DIGITAX works in close coordination with leading legal, regulatory, and corporate platforms.</p>
          </div>
          
          <div className="partners-clean-grid">
            <div className="partners-clean-row">
              {(partners.length >= 8 ? partners.slice(0, 4) : [
                { _id: 'p1', name: 'FBR Portal', logoUrl: '/partner-1.png' },
                { _id: 'p2', name: 'SECP Corp', logoUrl: '/partner-2.png' },
                { _id: 'p3', name: 'SMEDA Tech', logoUrl: '/partner-3.png' },
                { _id: 'p4', name: 'ICAP Network', logoUrl: '/partner-4.png' },
              ]).map((p, i) => (
                <div key={p._id || i} className="partner-logo-item">
                  <img 
                    src={imgUrl(p.logoUrl, '/digitax-logo.png')} 
                    alt={p.name || 'Partner'} 
                    loading="lazy"
                    onError={(e) => { e.target.src = '/digitax-logo.png'; }}
                  />
                </div>
              ))}
            </div>
            <div className="partners-clean-row">
              {(partners.length >= 8 ? partners.slice(4, 8) : [
                { _id: 'p5', name: 'SBP Central', logoUrl: '/partner-1.png' },
                { _id: 'p6', name: 'PRA Service', logoUrl: '/partner-2.png' },
                { _id: 'p7', name: 'SRB Portal', logoUrl: '/partner-3.png' },
                { _id: 'p8', name: 'SMEDA Core', logoUrl: '/partner-4.png' },
              ]).map((p, i) => (
                <div key={p._id || i} className="partner-logo-item">
                  <img 
                    src={imgUrl(p.logoUrl, '/digitax-logo.png')} 
                    alt={p.name || 'Partner'} 
                    loading="lazy"
                    onError={(e) => { e.target.src = '/digitax-logo.png'; }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 5: POPULAR SERVICES
      ═══════════════════════════════════════════════════════ */}
      <section className="section-padding" style={{ background: 'var(--color-light-bg)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '52px' }}>
            <span className="section-badge">⚡ MOST POPULAR</span>
            <h2 className="section-title">Popular Products &amp; Services</h2>
            <p className="section-sub">Professional legal filings at transparent, affordable rates. Certified by FBR.</p>
          </div>

          <div className="services-grid">
            {popularServices.map((svc, index) => {
              const isCenter = index === 1 || svc.highlight;
              return (
                <div key={svc._id} className={`service-card ${isCenter ? 'service-card-featured' : ''}`}>
                  <div className="service-card-icon">
                    {index === 0 ? '🆔' : index === 1 ? '📄' : '📊'}
                  </div>
                  <h3 className="service-card-title">{svc.name}</h3>
                  <p className="service-card-desc">{svc.description}</p>
                  {svc.price && (
                    <div className="service-card-price">
                      Starting at <strong>PKR {svc.price.toLocaleString()}</strong>
                    </div>
                  )}
                  <button
                    onClick={() => navigate('/signin')}
                    className={`btn ${isCenter ? 'btn-primary' : 'service-btn-outline'}`}
                    style={{ borderRadius: '25px', padding: '10px 24px', fontWeight: '700', fontSize: '13px', marginTop: '8px' }}
                  >
                    Click here to start now →
                  </button>
                </div>
              );
            })}
          </div>

          <div className="text-center" style={{ marginTop: '44px' }}>
            <Link to="/services" className="btn btn-primary" style={{ padding: '13px 36px', borderRadius: '30px', fontSize: '15px' }}>
              View All Services →
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 6: TESTIMONIALS
      ═══════════════════════════════════════════════════════ */}
      <section id="testimonials" className="section-padding" style={{ background: '#fff', position: 'relative', overflow: 'hidden' }}>
        {/* Decorative bg */}
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(26,86,160,0.06) 0%, transparent 70%)', borderRadius: '50%', zIndex: 0 }} />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', marginBottom: '52px' }}>
            <span className="section-badge">⭐ REVIEWS</span>
            <h2 className="section-title">What Our Clients Say</h2>
            <p className="section-sub">Real reviews from satisfied tax filer clients across Pakistan.</p>
          </div>

          <div className="testimonials-layout">
            {/* Left: Image with visitor widget */}
            <div className="testimonials-image-col">
              <div className="testimonials-img-shadow" />
              <img
                src={imgUrl(settings.secTestimonialsImage, FALLBACKS.testimonials)}
                alt="Client feedback"
                className="testimonials-main-img"
                onError={(e) => { e.target.src = FALLBACKS.testimonials; }}
              />
              {/* Visitor notification widget */}
              <div className="visitor-widget">
                <div className="visitor-dot" />
                <div>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#111' }}>{notifications[notifIdx].name}</div>
                  <div style={{ fontSize: '10px', color: '#6B7280' }}>{notifications[notifIdx].action}</div>
                  <div style={{ fontSize: '9px', color: '#10B981', fontWeight: '700' }}>{notifications[notifIdx].time}</div>
                </div>
              </div>
            </div>

            {/* Right: Testimonial cards slider */}
            <div className="testimonials-cards-col" style={{ position: 'relative', overflow: 'hidden' }}>
              <div 
                className="testimonials-slider-track"
                style={{
                  display: 'flex',
                  gap: '20px',
                  transition: 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                  transform: `translateX(-${activeReviewIdx * 100}%)`
                }}
              >
                {displayTestimonials.map((item, idx) => (
                  <div key={item._id || idx} className="testimonial-card" style={{ flex: '0 0 100%', minWidth: '100%' }}>
                    <img
                      src={imgUrl(item.photo, FALLBACKS.person)}
                      alt={item.name}
                      className="testimonial-avatar"
                      onError={(e) => { e.target.src = FALLBACKS.person; }}
                    />
                    <div style={{ flex: 1 }}>
                      <div className="testimonial-stars">{'★'.repeat(item.rating || 5)}</div>
                      <p className="testimonial-text">"{item.text}"</p>
                      <strong className="testimonial-name">{item.name}</strong>
                    </div>
                  </div>
                ))}
              </div>

              {/* Slider Dots */}
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '24px' }}>
                {displayTestimonials.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveReviewIdx(idx)}
                    style={{
                      width: idx === activeReviewIdx ? '20px' : '8px',
                      height: '8px',
                      borderRadius: '4px',
                      border: 'none',
                      background: idx === activeReviewIdx ? 'var(--color-primary)' : '#cbd5e1',
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      padding: 0
                    }}
                  />
                ))}
              </div>

              <div style={{ textAlign: 'right', marginTop: '24px' }}>
                <Link to="/reviews" className="btn btn-secondary" style={{ padding: '8px 22px', borderRadius: '20px', fontSize: '13px', fontWeight: '600' }}>
                  View All Reviews →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 7: MEET OUR TEAM (Figma Style)
      ═══════════════════════════════════════════════════════ */}
      <section className="section-padding" style={{ background: 'var(--color-light-bg)' }}>
        <div className="container">
          {/* "meet OUR TEAM" heading style */}
          <div className="team-heading-block">
            <div className="team-heading-line" />
            <div className="team-heading-text">
              <span className="team-heading-script">meet</span>
              <br />
              <span className="team-heading-bold">OUR TEAM</span>
            </div>
            <div className="team-heading-line" />
          </div>

          <p className="section-sub text-center" style={{ marginBottom: '52px' }}>
            Expert advisors dedicated to secure, accurate, and professional tax declarations.
          </p>

          {/* Team Slider */}
          <div style={{ position: 'relative' }}>
            <button className="team-nav-btn team-nav-left" onClick={() => scrollTeam('left')}>‹</button>

            <div className="team-cards-track" ref={teamTrackRef}>
              {displayTeam.map((member, idx) => (
                <div key={member._id} className="team-card-v2">
                  {/* Circular photo with gradient ring */}
                  <div className="team-photo-ring">
                    <img
                      src={imgUrl(member.photo, FALLBACKS.person)}
                      alt={member.name}
                      className="team-photo-img"
                      onError={(e) => { e.target.src = FALLBACKS.person; }}
                    />
                  </div>
                  <h3 className="team-name-v2">{member.name}</h3>
                  <p className="team-role-v2">{member.designation}</p>
                  {/* Social links placeholder */}
                  <div className="team-socials">
                    <span className="team-social-dot" style={{ background: '#1A56A0' }} />
                    <span className="team-social-dot" style={{ background: '#0077B5' }} />
                    <span className="team-social-dot" style={{ background: '#B21E24' }} />
                  </div>
                </div>
              ))}
            </div>

            <button className="team-nav-btn team-nav-right" onClick={() => scrollTeam('right')}>›</button>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 8: BLOG & TAX UPDATES
      ═══════════════════════════════════════════════════════ */}
      <section className="section-padding" style={{ background: '#fff' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '48px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span className="section-badge">📰 INSIGHTS</span>
              <h2 className="section-title" style={{ marginBottom: '8px' }}>Tax Guide &amp; Blog Updates</h2>
              <p className="section-sub" style={{ margin: 0 }}>Latest news on Finance Acts, FBR rules, and SECP filings.</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#f8faff', padding: '10px 18px', borderRadius: '12px', border: '1px solid #e8f0fa' }}>
              <img
                src={imgUrl(settings.logoUrl, '/digitax-logo.png')}
                alt="Digitax"
                style={{ height: '32px', objectFit: 'contain' }}
                onError={(e) => { e.target.src = '/digitax-logo.png'; }}
              />
              <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--color-primary-dark)' }}>Digitax Official Blog</span>
            </div>
          </div>

          <div className="blogs-grid">
            {blogs.length > 0 ? blogs.map((post) => (
              <div key={post._id} className="blog-card">
                <div className="blog-card-img-wrap">
                  <img
                    src={imgUrl(post.image, FALLBACKS.blog)}
                    alt={post.title}
                    className="blog-card-img"
                    onError={(e) => { e.target.src = FALLBACKS.blog; }}
                  />
                  <span className="blog-cat-badge">{post.category}</span>
                </div>
                <div className="blog-card-body">
                  <h3 className="blog-card-title">{post.title}</h3>
                  <p className="blog-card-excerpt">{post.excerpt}</p>
                </div>
                <div className="blog-card-footer">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '11px', fontWeight: '700' }}>D</div>
                    <span style={{ fontSize: '11px', color: '#6B7280' }}>Digitax Legal</span>
                  </div>
                  <span style={{ fontSize: '11px', color: '#9CA3AF' }}>
                    {new Date(post.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </div>
            )) : (
              <p style={{ color: 'var(--color-gray-text)', textAlign: 'center', gridColumn: '1/-1', padding: '40px' }}>No articles published yet.</p>
            )}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 9: GALLERY
      ═══════════════════════════════════════════════════════ */}
      <section className="section-padding" style={{ background: 'var(--color-light-bg)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <span className="section-badge">📸 GALLERY</span>
            <h2 className="section-title">Our Office &amp; Events</h2>
            <p className="section-sub">Tax seminars, FBR consultations, and our team at work.</p>
          </div>

          <div className="gallery-masonry">
            {displayGallery.map((item, idx) => (
              <div
                key={item._id}
                className={`gallery-item ${idx === 0 ? 'gallery-item-wide' : ''}`}
                onClick={() => setLightboxImg(item)}
              >
                <img
                  src={imgUrl(item.url, FALLBACKS.gallery)}
                  alt={item.caption || 'Gallery'}
                  className="gallery-img"
                  onError={(e) => { e.target.src = FALLBACKS.gallery; }}
                />
                <div className="gallery-overlay">
                  <div className="gallery-overlay-icon">🔍</div>
                  {item.caption && <div className="gallery-caption-text">{item.caption}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SECTION 10: FAQ
      ═══════════════════════════════════════════════════════ */}
      {faqs.length > 0 && (
        <section className="section-padding" style={{ background: '#fff' }}>
          <div className="container">
            <div style={{ textAlign: 'center', marginBottom: '48px' }}>
              <span className="section-badge">❓ FAQ</span>
              <h2 className="section-title">Frequently Asked Questions</h2>
              <p className="section-sub">Quick answers to common FBR and tax filing queries.</p>
            </div>
            <div className="faq-accordion" style={{ maxWidth: '800px', margin: '0 auto' }}>
              {faqs.map((faq) => (
                <div key={faq._id} className="faq-item">
                  <button
                    className="faq-question"
                    onClick={() => setOpenFaq(openFaq === faq._id ? null : faq._id)}
                  >
                    <span>{faq.question}</span>
                    <span className={`faq-chevron ${openFaq === faq._id ? 'open' : ''}`}>›</span>
                  </button>
                  {openFaq === faq._id && (
                    <div className="faq-answer">{faq.answer}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════
          CTA BANNER
      ═══════════════════════════════════════════════════════ */}
      <section style={{ background: 'linear-gradient(135deg, #0D3B7A 0%, #1A56A0 50%, #0D3B7A 100%)', padding: '70px 0' }}>
        <div className="container text-center">
          <h2 style={{ fontSize: '36px', fontWeight: '900', color: '#fff', marginBottom: '16px', lineHeight: '1.2' }}>
            Ready to File Your Tax Return?
          </h2>
          <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.75)', marginBottom: '36px', maxWidth: '500px', margin: '0 auto 36px' }}>
            Join 50,000+ taxpayers who trust DIGITAX for secure, professional FBR filing.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/signup" className="btn" style={{ background: '#fff', color: '#0D3B7A', padding: '14px 36px', borderRadius: '30px', fontWeight: '800', fontSize: '15px' }}>
              Start Filing Free
            </Link>
            <a href={`https://wa.me/${settings.contactWhatsApp}`} target="_blank" rel="noopener noreferrer" className="btn" style={{ background: 'transparent', color: '#fff', border: '2px solid rgba(255,255,255,0.5)', padding: '14px 36px', borderRadius: '30px', fontWeight: '700', fontSize: '15px' }}>
              💬 WhatsApp Us
            </a>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          LIGHTBOX
      ═══════════════════════════════════════════════════════ */}
      {lightboxImg && (
        <div className="lightbox-modal" onClick={() => setLightboxImg(null)}>
          <div className="lightbox-content-box" onClick={(e) => e.stopPropagation()}>
            <button className="lightbox-close" onClick={() => setLightboxImg(null)}>×</button>
            <img
              src={imgUrl(lightboxImg.url, FALLBACKS.gallery)}
              alt={lightboxImg.caption || 'Preview'}
              className="lightbox-img"
              onError={(e) => { e.target.src = FALLBACKS.gallery; }}
            />
            {lightboxImg.caption && <div className="lightbox-caption">{lightboxImg.caption}</div>}
          </div>
        </div>
      )}

      {/* All Testimonials Modal */}
      {showAllTestimonials && (
        <div className="lightbox-modal" onClick={() => setShowAllTestimonials(false)}>
          <div className="card-glass" onClick={(e) => e.stopPropagation()} style={{ background: '#fff', padding: '32px', borderRadius: '20px', maxWidth: '600px', width: '92%', maxHeight: '80vh', overflowY: 'auto', position: 'relative' }}>
            <button onClick={() => setShowAllTestimonials(false)} style={{ position: 'absolute', top: '16px', right: '20px', background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#374151' }}>×</button>
            <h3 style={{ fontSize: '20px', color: 'var(--color-primary-dark)', marginBottom: '24px' }}>All Client Reviews</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {displayTestimonials.map((item) => (
                <div key={item._id} className="testimonial-card" style={{ padding: '16px' }}>
                  <img src={imgUrl(item.photo, FALLBACKS.person)} alt={item.name} className="testimonial-avatar" onError={(e) => { e.target.src = FALLBACKS.person; }} />
                  <div>
                    <div className="testimonial-stars">{'★'.repeat(item.rating || 5)}</div>
                    <p className="testimonial-text">"{item.text}"</p>
                    <strong className="testimonial-name">— {item.name}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
