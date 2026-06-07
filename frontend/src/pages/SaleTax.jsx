import React, { useState, useEffect } from 'react';
import { API_BASE } from '../context/AuthContext';

const SaleTax = () => {
  const [faqs, setFaqs] = useState([]);
  const [activeFaq, setActiveFaq] = useState(null);
  const [settings, setSettings] = useState({
    contactPhone: '+92 300 1234567',
    contactWhatsApp: '923001234567'
  });
  const [partners, setPartners] = useState([]);

  // --- STATE FOR PRODUCTS ROTATING CAROUSEL ---
  const [carouselIndex, setCarouselIndex] = useState(1);
  const products = [
    { title: 'FBR GST STRN', desc: 'Federal General Sales Tax Registration for manufacturers & importers.' },
    { title: 'Provincial Sales Tax', desc: 'PRA (Punjab), SRB (Sindh), KPRA (KP), BRA (Balochistan) filings.' },
    { title: 'Monthly GST Returns', desc: 'Secure monthly FBR Annexure-C and sales tax summary filings.' },
    { title: 'Refund Claims', desc: 'Processing of sales tax refund claims through FBR FASTER system.' }
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [faqRes, settRes, partRes] = await Promise.all([
          fetch(`${API_BASE}/cms/faqs`),
          fetch(`${API_BASE}/cms/settings`),
          fetch(`${API_BASE}/cms/partners`)
        ]);

        if (faqRes.ok) setFaqs(await faqRes.json());
        if (settRes.ok) {
          const d = await settRes.json();
          if (d) setSettings(d);
        }
        if (partRes.ok) setPartners(await partRes.json());
      } catch (err) {
        console.error('Failed to fetch CMS or FAQs:', err);
      }
    };
    fetchData();
  }, []);

  const getWhatsAppLink = (context) => {
    const text = encodeURIComponent(`Hi Digitax! I want to arrange a call to discuss ${context}.`);
    return `https://wa.me/${settings.contactWhatsApp || '923001234567'}?text=${text}`;
  };

  const handleNextProduct = () => {
    setCarouselIndex((prev) => (prev + 1) % products.length);
  };

  const handlePrevProduct = () => {
    setCarouselIndex((prev) => (prev - 1 + products.length) % products.length);
  };

  const toggleFaq = (idx) => {
    setActiveFaq(activeFaq === idx ? null : idx);
  };

  return (
    <div className="animate-fade-in">
      {/* HERO BANNER */}
      <section className="hero-section" style={{ background: 'linear-gradient(135deg, #E8F0FA 0%, #FFFFFF 100%)', padding: '60px 0' }}>
        <div className="container hero-grid">
          <div className="hero-content">
            <h1 className="hero-title" style={{ fontSize: '38px', color: 'var(--color-primary-dark)' }}>
              Sales Tax & GST Registration
            </h1>
            <p className="hero-subtitle">
              Expert corporate setup and monthly returns handling for federal (FBR) and provincial sales tax departments. Avoid audits and stay compliant.
            </p>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <a href={`tel:${settings.contactPhone || '+923001234567'}`} className="btn btn-primary">
                📞 Arrange a Call
              </a>
              <a href={getWhatsAppLink('Sales Tax Registration')} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                💬 WhatsApp
              </a>
            </div>
          </div>
          <div className="hero-image-area">
            <img 
              src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=800" 
              alt="Sales Tax Consulting" 
              className="hero-img"
              style={{ border: '4px solid var(--color-white)' }}
            />
          </div>
        </div>
      </section>

      {/* POPULAR PRODUCTS (Rotating Carousel) */}
      <section className="section-padding" style={{ backgroundColor: 'var(--color-white)' }}>
        <div className="container">
          <h2 className="text-center" style={{ fontSize: '32px', marginBottom: '8px' }}>
            Popular Sales Tax Products
          </h2>
          <p className="text-center" style={{ color: 'var(--color-gray-text)', marginBottom: '40px' }}>
            Click or slide through our primary offerings.
          </p>

          <div className="products-carousel-container">
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '24px' }}>
              <button className="slider-btn" onClick={handlePrevProduct}>‹</button>
              
              <div className="products-carousel-track">
                {products.map((prod, index) => {
                  let cardClass = 'product-card';
                  if (index === carouselIndex) {
                    cardClass += ' center';
                  } else {
                    cardClass += ' faded';
                  }
                  return (
                    <div 
                      key={index} 
                      className={cardClass}
                      onClick={() => setCarouselIndex(index)}
                      style={{ cursor: 'pointer' }}
                    >
                      <h3 className="product-card-title">{prod.title}</h3>
                      <p className="product-card-desc">{prod.desc}</p>
                    </div>
                  );
                })}
              </div>

              <button className="slider-btn" onClick={handleNextProduct}>›</button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION (Accordion) */}
      <section className="section-padding" style={{ backgroundColor: 'var(--color-light-bg)' }}>
        <div className="container">
          <h2 className="text-center" style={{ fontSize: '32px', marginBottom: '8px' }}>
            Frequently Asked Questions
          </h2>
          <p className="text-center" style={{ color: 'var(--color-gray-text)', marginBottom: '40px' }}>
            Get clear answers to complex sales tax rules.
          </p>

          <div className="faq-accordion">
            {(faqs.length > 0 ? faqs : [
              { question: 'Who is required to register for Sales Tax in Pakistan?', answer: 'Any manufacturer, retailer with annual turnover exceeding FBR limits, importer, or service provider operating in Punjab, Sindh, KPK, or Islamabad is legally required to obtain a Sales Tax registration number.' },
              { question: 'What is the standard GST rate in Pakistan?', answer: 'The standard sales tax rate on goods is 18% under FBR. Provincial service tax rates vary between 13% to 16% depending on the service category and region.' },
              { question: 'What happens if we miss the monthly sales tax filing?', answer: 'Missing monthly filings attracts automatic FBR penalties of PKR 5,000 to PKR 10,000 per month, blacklists the STRN, and disables the input tax adjustments of your buyers.' }
            ]).map((faq, idx) => (
              <div 
                className={`faq-item ${activeFaq === idx ? 'active' : ''}`} 
                key={idx}
              >
                <div className="faq-question-box" onClick={() => toggleFaq(idx)}>
                  <div className="faq-question">{faq.question}</div>
                  <div className="faq-icon-arrow">▼</div>
                </div>
                <div className="faq-answer-box">
                  {faq.answer}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OUR PARTNERS */}
      <section className="section-padding" style={{ backgroundColor: 'var(--color-white)' }}>
        <div className="container">
          <h2 className="text-center" style={{ fontSize: '28px', marginBottom: '40px' }}>
            Collaborations & Integrations
          </h2>
          <div className="grid-4" style={{ textAlign: 'center' }}>
            {partners.length > 0 ? (
              partners.map((partner) => (
                <div key={partner._id} className="card-glass" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '120px' }}>
                  <img src={partner.logoUrl} alt={partner.name} style={{ maxHeight: '80px', maxWidth: '100%', objectFit: 'contain' }} />
                </div>
              ))
            ) : (
              // Fallback
              ['Federal Board of Revenue', 'Securities & Exchange Commission', 'SMEDA Pakistan', 'Punjab Revenue Authority'].map((name, idx) => (
                <div key={idx} className="card-glass" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '120px' }}>
                  <strong style={{ color: 'var(--color-primary)' }}>{name}</strong>
                  <span style={{ fontSize: '11px', color: 'var(--color-gray-text)' }}>Official Partner</span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default SaleTax;
