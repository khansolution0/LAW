import React, { useEffect, useState } from 'react';
import { API_BASE } from '../context/AuthContext';
import SEO from '../components/SEO';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const TermsConditions = () => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadContent = async () => {
      try {
        const res = await fetch(`${API_BASE}/cms/settings`);
        if (res.ok) {
          const data = await res.json();
          setContent(data?.termsConditions || '<h1>Terms &amp; Conditions</h1><p>Welcome to DIGITAX. Terms of service are currently being initialized. Please contact support for instant tax consultations.</p>');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadContent();
  }, []);

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <SEO 
        title="Terms & Conditions — DIGITAX"
        description="Review the terms and conditions for using DIGITAX online tax filing and legal consulting services in Pakistan."
      />
      <Navbar />
      
      <main style={{ flex: 1, padding: '60px 0' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <div 
            className="card-glass" 
            style={{ 
              background: '#fff', 
              padding: '40px', 
              borderRadius: '16px', 
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
              lineHeight: '1.8',
              color: '#334155'
            }}
          >
            {loading ? (
              <div className="loader-container"><div className="loader"></div></div>
            ) : (
              <div 
                className="dynamic-content"
                dangerouslySetInnerHTML={{ __html: content }} 
              />
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default TermsConditions;
