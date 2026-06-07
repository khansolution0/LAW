import React, { useEffect, useState } from 'react';
import { API_BASE } from '../context/AuthContext';
import SEO from '../components/SEO';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', text: '', rating: 5, photo: '' });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const loadReviews = async () => {
    try {
      const res = await fetch(`${API_BASE}/cms/testimonials`);
      if (res.ok) {
        setReviews(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg('');
    try {
      const res = await fetch(`${API_BASE}/cms/testimonials`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setSuccessMsg('Thank you! Your review has been submitted successfully.');
        setFormData({ name: '', text: '', rating: 5, photo: '' });
        setShowForm(false);
        loadReviews();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const imgUrl = (src, fallback = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120') => {
    if (!src) return fallback;
    if (src.startsWith('http')) return src;
    if (src.startsWith('/uploads')) return `http://localhost:5000${src}`;
    return src;
  };

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <SEO 
        title="Client Reviews & Testimonials — DIGITAX"
        description="Read real user reviews and testimonials from individuals and businesses filing taxes online in Pakistan with DIGITAX."
      />
      <Navbar />
      
      <main style={{ flex: 1, padding: '60px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <span className="section-badge">⭐ Feedbacks</span>
            <h1 className="section-title" style={{ marginTop: '10px' }}>What Our Clients Say</h1>
            <p className="section-sub" style={{ marginBottom: '24px' }}>
              We are proud to serve over 50,000+ taxpayers across Pakistan. Read about their tax filing experience.
            </p>
            <button 
              onClick={() => setShowForm(!showForm)} 
              className="btn btn-primary"
              style={{ borderRadius: '30px', padding: '12px 30px', fontWeight: '700' }}
            >
              {showForm ? 'Close Form' : 'Write a Review'}
            </button>
          </div>

          {showForm && (
            <div className="card-glass" style={{ maxWidth: '600px', margin: '0 auto 40px', background: '#fff', padding: '30px' }}>
              <h2 style={{ fontSize: '20px', marginBottom: '20px', color: 'var(--color-primary-dark)' }}>Submit Your Testimonial</h2>
              {successMsg && (
                <div style={{ color: '#047857', background: '#ecfdf5', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontWeight: '600', fontSize: '14px' }}>
                  ✓ {successMsg}
                </div>
              )}
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="e.g. Kamran Khan"
                    value={formData.name} 
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                    required 
                  />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Rating (1 to 5 Stars)</label>
                    <select 
                      className="form-control"
                      value={formData.rating} 
                      onChange={(e) => setFormData({ ...formData, rating: parseInt(e.target.value) })}
                    >
                      {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Avatar URL (Optional)</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="e.g. https://images.unsplash.com/..." 
                      value={formData.photo} 
                      onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Review Details</label>
                  <textarea 
                    className="form-control" 
                    rows="4" 
                    placeholder="Describe your tax filing experience with DIGITAX..."
                    value={formData.text} 
                    onChange={(e) => setFormData({ ...formData, text: e.target.value })} 
                    required 
                  />
                </div>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ width: '100%', borderRadius: '8px' }}
                  disabled={submitting}
                >
                  {submitting ? 'Submitting...' : 'Submit Testimonial'}
                </button>
              </form>
            </div>
          )}

          {loading ? (
            <div className="loader-container"><div className="loader"></div></div>
          ) : (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', 
              gap: '24px' 
            }}>
              {reviews.map((item) => (
                <div 
                  key={item._id} 
                  className="testimonial-card"
                  style={{ background: '#fff', padding: '28px', border: '1px solid #e2e8f0', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                    <img 
                      src={imgUrl(item.photo)} 
                      alt={item.name} 
                      className="testimonial-avatar"
                      style={{ width: '56px', height: '56px', border: '2px solid var(--color-primary)' }}
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120'; }}
                    />
                    <div>
                      <h3 style={{ fontSize: '16px', margin: 0, fontWeight: '700', color: 'var(--color-primary-dark)' }}>{item.name}</h3>
                      <div className="testimonial-stars" style={{ marginTop: '2px' }}>{'★'.repeat(item.rating || 5)}{'☆'.repeat(5 - (item.rating || 5))}</div>
                    </div>
                  </div>
                  <p className="testimonial-text" style={{ margin: 0, color: '#475569', fontSize: '14px', lineHeight: '1.6' }}>
                    "{item.text}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Reviews;
