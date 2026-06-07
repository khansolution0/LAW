import React, { useState, useEffect } from 'react';
import { API_BASE } from '../context/AuthContext';

const BusinessServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [settings, setSettings] = useState({
    contactPhone: '+92 300 1234567',
    contactWhatsApp: '923001234567'
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [servRes, settRes] = await Promise.all([
          fetch(`${API_BASE}/services`),
          fetch(`${API_BASE}/cms/settings`)
        ]);

        if (servRes.ok) {
          setServices(await servRes.json());
        }
        if (settRes.ok) {
          const d = await settRes.json();
          if (d) setSettings(d);
        }
      } catch (err) {
        console.error('Failed to fetch services or settings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filter categories
  const categories = ['All', ...new Set(services.map(s => s.category))];

  const filteredServices = activeCategory === 'All' 
    ? services 
    : services.filter(s => s.category === activeCategory);

  const getWhatsAppLink = (serviceName) => {
    const text = encodeURIComponent(`Hi Digitax! I want to request details for the service: ${serviceName}.`);
    return `https://wa.me/${settings.contactWhatsApp || '923001234567'}?text=${text}`;
  };

  return (
    <div className="container section-padding animate-fade-in">
      <div className="business-header">
        <h1 style={{ fontSize: '38px', marginBottom: '16px' }}>Our Business Services</h1>
        <p style={{ color: 'var(--color-gray-text)', fontSize: '18px' }}>
          Explore our expert financial, tax filing, and company incorporation services. Quick, secure, and fully compliant.
        </p>
      </div>

      {/* Filter Tabs Bar (Horizontal Tabs, NOT dropdown) */}
      <div className="filter-tabs-container">
        {categories.map((cat, idx) => (
          <button
            key={idx}
            className={`filter-tab ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loader-container">
          <div className="loader"></div>
        </div>
      ) : (
        <div className="grid-2">
          {filteredServices.length > 0 ? (
            filteredServices.map((service) => (
              <div className="service-card" key={service._id}>
                <div>
                  <div className="service-card-header">
                    <h3 className="service-title">{service.name}</h3>
                    <div className="service-price">PKR {parseFloat(service.price).toLocaleString()}</div>
                  </div>
                  <p className="service-desc">{service.description}</p>
                  
                  <div className="service-meta-box">
                    <div className="service-meta-row">
                      <strong>📋 Requirements:</strong> {service.requirements}
                    </div>
                    <div className="service-meta-row" style={{ marginTop: '10px' }}>
                      <strong>🕒 Delivery Time:</strong> {service.workingDays} working days
                    </div>
                  </div>
                </div>

                <div className="service-actions">
                  <a 
                    href={`tel:${settings.contactPhone || '+923001234567'}`} 
                    className="btn btn-call"
                  >
                    📞 Request a Call
                  </a>
                  <a 
                    href={getWhatsAppLink(service.name)} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn btn-whatsapp"
                  >
                    💬 WhatsApp
                  </a>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center" style={{ gridColumn: 'span 2', padding: '40px' }}>
              <p style={{ color: 'var(--color-gray-text)' }}>No services available in this category.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BusinessServices;
