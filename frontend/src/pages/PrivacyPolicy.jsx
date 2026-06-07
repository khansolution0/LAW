import React, { useEffect, useState } from 'react';
import { API_BASE } from '../context/AuthContext';
import SEO from '../components/SEO';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const PrivacyPolicy = () => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadContent = async () => {
      try {
        const res = await fetch(`${API_BASE}/cms/settings`);
        if (res.ok) {
          const data = await res.json();
          setContent(data?.privacyPolicy || '<h1>Privacy Policy</h1><p>Welcome to DIGITAX. Privacy settings are currently being initialized. All client records and declarations are kept strictly secure.</p>');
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
        title="Privacy Policy — DIGITAX"
        description="Read the DIGITAX Privacy Policy. We ensure secure, confidential processing of all FBR tax returns and client financial records."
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

export default PrivacyPolicy;
