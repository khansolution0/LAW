import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, API_BASE } from '../context/AuthContext';

// ─── Image Uploader Helper Component ────────────────────────────────────────
const ImageUploader = ({ label, currentUrl, onUploaded, token }) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(currentUrl || '');
  const fileRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch(`${API_BASE}/cms/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (res.ok) {
        const { url } = await res.json();
        setPreview(`http://localhost:5000${url}`);
        onUploaded(url);
      } else {
        alert('Upload failed. Please try again.');
      }
    } catch (err) {
      alert('Upload error: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ marginBottom: '16px' }}>
      {label && <label className="form-label">{label}</label>}
      <div
        onClick={() => fileRef.current?.click()}
        style={{
          border: '2px dashed var(--color-primary)',
          borderRadius: '12px',
          padding: '16px',
          cursor: 'pointer',
          textAlign: 'center',
          background: 'rgba(26,86,160,0.04)',
          transition: 'all 0.2s',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {preview ? (
          <img
            src={preview}
            alt="preview"
            style={{ maxHeight: '120px', maxWidth: '100%', borderRadius: '8px', objectFit: 'cover' }}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        ) : (
          <div style={{ color: 'var(--color-primary)', fontWeight: '700', fontSize: '14px' }}>
            📁 Click to upload image
          </div>
        )}
        {uploading && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', color: 'var(--color-primary)' }}>
            ⏳ Uploading...
          </div>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
    </div>
  );
};

// ─── Main Admin Dashboard ────────────────────────────────────────────────────
const AdminDashboard = () => {
  const { user, token, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && user.role !== 'admin') navigate('/dashboard');
  }, [user, navigate]);

  const [activeTab, setActiveTab] = useState('filings');
  const [loading, setLoading] = useState(true);
  const [selectedFiling, setSelectedFiling] = useState(null);

  // ─── Data States ─────────────────────────────────────────────────────────
  const [filings, setFilings] = useState([]);
  const [slabs, setSlabs] = useState([]);
  const [services, setServices] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [team, setTeam] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [settings, setSettings] = useState({
    announcement: '',
    heroTitle: '',
    heroSubtitle: '',
    heroImage: '',
    brandName: '',
    logoUrl: '',
    faviconUrl: '',
    mapLat: '',
    mapLng: '',
    mapZoom: '',
    contactPhone: '',
    contactWhatsApp: '',
    contactEmail: '',
    contactAddress: '',
    secPopularProductsImage: '',
    secTestimonialsImage: '',
    secTeamImage: '',
    secBlogImage: '',
    secGalleryImage: '',
    socialLinks: { facebook: '', youtube: '', twitter: '', linkedin: '', whatsapp: '' },
  });

  // ─── Form States ──────────────────────────────────────────────────────────
  const [newSlabYear, setNewSlabYear] = useState('');
  const [slabRules] = useState([
    { min: 0, max: 600000, baseTax: 0, rate: 0 },
    { min: 600000, max: 1200000, baseTax: 0, rate: 5 },
    { min: 1200000, max: 2200000, baseTax: 30000, rate: 15 },
    { min: 2200000, max: 99999999, baseTax: 180000, rate: 25 },
  ]);
  const [newService, setNewService] = useState({ category: 'Income Tax Return', name: '', description: '', requirements: '', price: '', workingDays: '' });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' });
  const [newTestimonial, setNewTestimonial] = useState({ name: '', text: '', rating: 5, photo: '' });
  const [newTeam, setNewTeam] = useState({ name: '', designation: '', photo: '' });
  const [newGallery, setNewGallery] = useState({ url: '', caption: '' });
  const [newBlog, setNewBlog] = useState({ title: '', excerpt: '', content: '', image: '', category: 'Tax Tips' });
  const [settingsSaved, setSettingsSaved] = useState(false);

  // ─── Fetch All Admin Data ─────────────────────────────────────────────────
  const fetchAll = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [filRes, slabRes, servRes, settRes, faqRes, testRes, teamRes, galRes, blogRes] = await Promise.all([
        fetch(`${API_BASE}/filing/all`, { headers }),
        fetch(`${API_BASE}/calculator/slabs`),
        fetch(`${API_BASE}/services`),
        fetch(`${API_BASE}/cms/settings`),
        fetch(`${API_BASE}/cms/faqs`),
        fetch(`${API_BASE}/cms/testimonials`),
        fetch(`${API_BASE}/cms/team`),
        fetch(`${API_BASE}/cms/gallery`),
        fetch(`${API_BASE}/cms/blogs`),
      ]);
      if (filRes.ok) setFilings(await filRes.json());
      if (slabRes.ok) setSlabs(await slabRes.json());
      if (servRes.ok) setServices(await servRes.json());
      if (faqRes.ok) setFaqs(await faqRes.json());
      if (testRes.ok) setTestimonials(await testRes.json());
      if (teamRes.ok) setTeam(await teamRes.json());
      if (galRes.ok) setGallery(await galRes.json());
      if (blogRes.ok) setBlogs(await blogRes.json());
      if (settRes.ok) { const d = await settRes.json(); if (d) setSettings(prev => ({ ...prev, ...d })); }
    } catch (err) { console.error('Admin fetch error:', err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, [token]);

  // ─── Handlers: Status / PDF ───────────────────────────────────────────────
  const handleUpdateStatus = async (filingId, status) => {
    try {
      await fetch(`${API_BASE}/filing/${filingId}/status`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }) });
      setFilings(filings.map(f => f._id === filingId ? { ...f, status } : f));
    } catch (err) { console.error(err); }
  };

  const handleDownloadPDF = async (filingId, year) => {
    try {
      const res = await fetch(`${API_BASE}/filing/${filingId}/pdf`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `Digitax_Filing_${year}.pdf`;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
      }
    } catch (err) { console.error(err); }
  };

  // ─── Handler: Settings ────────────────────────────────────────────────────
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/cms/settings`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(settings) });
      if (res.ok) { setSettingsSaved(true); setTimeout(() => setSettingsSaved(false), 3000); }
    } catch (err) { console.error(err); }
  };

  // ─── Handler: Slabs ───────────────────────────────────────────────────────
  const handleAddSlab = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/calculator/slabs`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ year: newSlabYear, rules: slabRules }) });
      if (res.ok) { const added = await res.json(); setSlabs([...slabs, added]); setNewSlabYear(''); }
      else { const err = await res.json(); alert(err.message); }
    } catch (err) { console.error(err); }
  };

  const handleDeleteSlab = async (id) => {
    if (!window.confirm('Delete this slab year?')) return;
    try {
      await fetch(`${API_BASE}/calculator/slabs/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      setSlabs(slabs.filter(s => s._id !== id));
    } catch (err) { console.error(err); }
  };

  // ─── Handler: Services ────────────────────────────────────────────────────
  const handleAddService = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/services`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ ...newService, price: parseFloat(newService.price), workingDays: parseInt(newService.workingDays) }) });
      if (res.ok) { setServices([...services, await res.json()]); setNewService({ category: 'Income Tax Return', name: '', description: '', requirements: '', price: '', workingDays: '' }); }
    } catch (err) { console.error(err); }
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    try {
      await fetch(`${API_BASE}/services/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      setServices(services.filter(s => s._id !== id));
    } catch (err) { console.error(err); }
  };

  // ─── Handler: FAQs ────────────────────────────────────────────────────────
  const handleAddFaq = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/cms/faqs`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(newFaq) });
      if (res.ok) { setFaqs([...faqs, await res.json()]); setNewFaq({ question: '', answer: '' }); }
    } catch (err) { console.error(err); }
  };

  const handleDeleteFaq = async (id) => {
    if (!window.confirm('Delete FAQ?')) return;
    try {
      await fetch(`${API_BASE}/cms/faqs/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      setFaqs(faqs.filter(f => f._id !== id));
    } catch (err) { console.error(err); }
  };

  // ─── Handler: Testimonials ────────────────────────────────────────────────
  const handleAddTestimonial = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/cms/testimonials`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(newTestimonial) });
      if (res.ok) { setTestimonials([...testimonials, await res.json()]); setNewTestimonial({ name: '', text: '', rating: 5, photo: '' }); }
    } catch (err) { console.error(err); }
  };

  const handleDeleteTestimonial = async (id) => {
    if (!window.confirm('Delete testimonial?')) return;
    try {
      await fetch(`${API_BASE}/cms/testimonials/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      setTestimonials(testimonials.filter(t => t._id !== id));
    } catch (err) { console.error(err); }
  };

  // ─── Handler: Team ────────────────────────────────────────────────────────
  const handleAddTeam = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/cms/team`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(newTeam) });
      if (res.ok) { setTeam([...team, await res.json()]); setNewTeam({ name: '', designation: '', photo: '' }); }
    } catch (err) { console.error(err); }
  };

  const handleDeleteTeam = async (id) => {
    if (!window.confirm('Delete team member?')) return;
    try {
      await fetch(`${API_BASE}/cms/team/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      setTeam(team.filter(t => t._id !== id));
    } catch (err) { console.error(err); }
  };

  // ─── Handler: Gallery ─────────────────────────────────────────────────────
  const handleAddGallery = async (e) => {
    e.preventDefault();
    if (!newGallery.url) { alert('Please upload an image first.'); return; }
    try {
      const res = await fetch(`${API_BASE}/cms/gallery`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(newGallery) });
      if (res.ok) { setGallery([...gallery, await res.json()]); setNewGallery({ url: '', caption: '' }); }
    } catch (err) { console.error(err); }
  };

  const handleDeleteGallery = async (id) => {
    if (!window.confirm('Delete gallery image?')) return;
    try {
      await fetch(`${API_BASE}/cms/gallery/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      setGallery(gallery.filter(g => g._id !== id));
    } catch (err) { console.error(err); }
  };

  // ─── Handler: Blogs ───────────────────────────────────────────────────────
  const handleAddBlog = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/cms/blogs`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(newBlog) });
      if (res.ok) { setBlogs([...blogs, await res.json()]); setNewBlog({ title: '', excerpt: '', content: '', image: '', category: 'Tax Tips' }); }
    } catch (err) { console.error(err); }
  };

  const handleDeleteBlog = async (id) => {
    if (!window.confirm('Delete blog post?')) return;
    try {
      await fetch(`${API_BASE}/cms/blogs/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      setBlogs(blogs.filter(b => b._id !== id));
    } catch (err) { console.error(err); }
  };

  // ─── Stats ────────────────────────────────────────────────────────────────
  const pendingFilings = filings.filter(f => f.status === 'Pending').length;
  const completedFilings = filings.filter(f => f.status === 'Completed').length;

  if (!user || user.role !== 'admin') return null;

  const sidebarItems = [
    { id: 'filings', icon: '📁', label: 'Client Filings' },
    { id: 'slabs', icon: '📊', label: 'Tax Slabs' },
    { id: 'services', icon: '💼', label: 'Services' },
    { id: 'testimonials', icon: '⭐', label: 'Testimonials' },
    { id: 'team', icon: '👥', label: 'Team Members' },
    { id: 'gallery', icon: '🖼️', label: 'Gallery' },
    { id: 'blogs', icon: '📝', label: 'Blog Posts' },
    { id: 'faqs', icon: '❓', label: 'FAQs' },
    { id: 'cms', icon: '⚙️', label: 'Site Settings' },
  ];

  return (
    <div className="admin-layout animate-fade-in">
      {/* ─── Sidebar ─────────────────────────────────────────────────────── */}
      <aside className="admin-sidebar">
        <div style={{ textAlign: 'center', marginBottom: '8px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: '22px', fontWeight: '900', color: '#fff', letterSpacing: '2px' }}>DIGITAX</div>
          <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', letterSpacing: '1.5px', textTransform: 'uppercase' }}>Admin Control Panel</div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
          {sidebarItems.map(item => (
            <button
              key={item.id}
              className={`admin-sidebar-link ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span style={{ fontSize: '16px' }}>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '12px' }}>
          <button className="admin-sidebar-link" onClick={() => navigate('/dashboard')} style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
            <span>🏠</span><span>Client View</span>
          </button>
          <button className="admin-sidebar-link" onClick={() => signOut()} style={{ color: '#f87171' }}>
            <span>🚪</span><span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ─── Main Content ────────────────────────────────────────────────── */}
      <main className="admin-content">
        {/* Top Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', paddingBottom: '16px', borderBottom: '2px solid var(--color-light-bg)' }}>
          <div>
            <h1 style={{ fontSize: '26px', margin: 0, color: 'var(--color-primary-dark)', fontWeight: '800' }}>
              {sidebarItems.find(s => s.id === activeTab)?.icon}{' '}
              {sidebarItems.find(s => s.id === activeTab)?.label}
            </h1>
            <p style={{ margin: '4px 0 0 0', color: 'var(--color-gray-text)', fontSize: '13px' }}>Logged in as <strong>{user.name}</strong> · Admin</p>
          </div>
          <div style={{ fontSize: '13px', color: 'var(--color-gray-text)', background: 'var(--color-light-bg)', padding: '6px 14px', borderRadius: '20px' }}>
            🟢 Portal Live
          </div>
        </div>

        {/* Stats Row */}
        <div className="admin-stats-row" style={{ marginBottom: '32px' }}>
          {[
            { label: 'Total Filings', val: filings.length, color: 'var(--color-primary)' },
            { label: 'Pending Review', val: pendingFilings, color: '#D97706' },
            { label: 'Completed', val: completedFilings, color: '#059669' },
            { label: 'Tax Slab Years', val: `${slabs.length}`, color: '#7C3AED' },
            { label: 'Blog Articles', val: blogs.length, color: '#DB2777' },
            { label: 'Team Members', val: team.length, color: '#0891B2' },
          ].map((s, i) => (
            <div key={i} className="admin-stat-card" style={{ borderColor: s.color }}>
              <div className="result-label">{s.label}</div>
              <div className="admin-stat-val" style={{ color: s.color }}>{s.val}</div>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="loader-container"><div className="loader"></div></div>
        ) : (
          <>
            {/* ═══════════════════════════════════════════════════════════ */}
            {/* PANEL 1: CLIENT FILINGS */}
            {activeTab === 'filings' && (
              <div className="admin-table-container animate-fade-in">
                <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Client FBR Submissions</h2>
                {filings.length > 0 ? (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Client Name</th><th>Year</th><th>Occupation</th>
                        <th>Residency</th><th>Status</th><th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filings.map((filing) => (
                        <tr key={filing._id}>
                          <td>
                            <strong>{filing.clientName || filing.personalInfo?.fullName}</strong>
                            <div style={{ fontSize: '11px', color: 'var(--color-gray-text)' }}>{filing.clientEmail} | {filing.personalInfo?.cnic}</div>
                          </td>
                          <td>{filing.year}</td>
                          <td>{filing.personalInfo?.occupation}</td>
                          <td>{filing.personalInfo?.residentStatus}</td>
                          <td>
                            <select value={filing.status} onChange={(e) => handleUpdateStatus(filing._id, e.target.value)} className="form-control" style={{ width: '135px', padding: '5px', fontSize: '12px' }}>
                              <option value="Pending">Pending</option>
                              <option value="Under Review">Under Review</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button onClick={() => setSelectedFiling(filing)} className="btn btn-primary" style={{ padding: '5px 10px', fontSize: '11px' }}>View</button>
                              <button onClick={() => handleDownloadPDF(filing._id, filing.year)} className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '11px' }}>PDF</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p style={{ color: 'var(--color-gray-text)', textAlign: 'center', padding: '32px' }}>No filings found yet.</p>
                )}
              </div>
            )}

            {/* ═══════════════════════════════════════════════════════════ */}
            {/* PANEL 2: TAX SLABS */}
            {activeTab === 'slabs' && (
              <div className="animate-fade-in">
                <div className="card-glass" style={{ marginBottom: '32px' }}>
                  <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>Add New Tax Year Slab</h2>
                  <form onSubmit={handleAddSlab} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
                    <div className="form-group" style={{ flex: 1, margin: 0 }}>
                      <label className="form-label">Tax Assessment Year</label>
                      <input type="text" placeholder="e.g. 2026-2027" className="form-control" value={newSlabYear} onChange={(e) => setNewSlabYear(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn btn-primary">Create Slab Year</button>
                  </form>
                </div>
                <div className="grid-2">
                  {slabs.map((slab) => (
                    <div className="card-glass" key={slab._id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <h3 style={{ fontSize: '16px' }}>📅 {slab.year}</h3>
                        <button onClick={() => handleDeleteSlab(slab._id)} className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '11px', color: 'red', borderColor: 'red' }}>Delete</button>
                      </div>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                        <thead><tr style={{ borderBottom: '1px solid #eee' }}><th style={{ padding: '4px' }}>Range (PKR)</th><th>Base Tax</th><th>Rate %</th></tr></thead>
                        <tbody>
                          {slab.rules?.map((rule, i) => (
                            <tr key={i} style={{ borderBottom: '1px solid #f3f4f6' }}>
                              <td style={{ padding: '4px' }}>{rule.min.toLocaleString()} — {rule.max.toLocaleString()}</td>
                              <td>{rule.baseTax.toLocaleString()}</td>
                              <td>{rule.rate}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ═══════════════════════════════════════════════════════════ */}
            {/* PANEL 3: SERVICES */}
            {activeTab === 'services' && (
              <div className="animate-fade-in">
                <div className="card-glass" style={{ marginBottom: '32px' }}>
                  <h2 style={{ fontSize: '18px', marginBottom: '20px' }}>Add New Service Card</h2>
                  <form onSubmit={handleAddService}>
                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Category</label>
                        <select className="form-control" value={newService.category} onChange={(e) => setNewService({ ...newService, category: e.target.value })}>
                          <option>Income Tax Return</option><option>GST Registration</option>
                          <option>Company Registration</option><option>Other Category</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Service Title</label>
                        <input type="text" className="form-control" value={newService.name} onChange={(e) => setNewService({ ...newService, name: e.target.value })} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Price (PKR)</label>
                        <input type="number" className="form-control" value={newService.price} onChange={(e) => setNewService({ ...newService, price: e.target.value })} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Working Days</label>
                        <input type="number" className="form-control" value={newService.workingDays} onChange={(e) => setNewService({ ...newService, workingDays: e.target.value })} required />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Requirements</label>
                      <input type="text" className="form-control" value={newService.requirements} onChange={(e) => setNewService({ ...newService, requirements: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Description</label>
                      <textarea className="form-control" rows="3" value={newService.description} onChange={(e) => setNewService({ ...newService, description: e.target.value })} required />
                    </div>
                    <button type="submit" className="btn btn-primary">Add Service</button>
                  </form>
                </div>
                <div className="grid-2">
                  {services.map((svc) => (
                    <div className="card-glass" key={svc._id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span className="coming-soon-badge">{svc.category}</span>
                        <button onClick={() => handleDeleteService(svc._id)} className="btn btn-secondary" style={{ padding: '3px 8px', fontSize: '11px', color: 'red', borderColor: 'red' }}>Delete</button>
                      </div>
                      <h3 style={{ fontSize: '16px', marginBottom: '6px' }}>{svc.name}</h3>
                      <div style={{ fontWeight: '700', color: 'var(--color-primary)', marginBottom: '8px' }}>PKR {svc.price?.toLocaleString()} · {svc.workingDays} days</div>
                      <p style={{ fontSize: '12px', color: 'var(--color-gray-text)', margin: 0 }}>{svc.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ═══════════════════════════════════════════════════════════ */}
            {/* PANEL 4: TESTIMONIALS */}
            {activeTab === 'testimonials' && (
              <div className="animate-fade-in">
                <div className="card-glass" style={{ marginBottom: '32px' }}>
                  <h2 style={{ fontSize: '18px', marginBottom: '20px' }}>Add New Testimonial</h2>
                  <form onSubmit={handleAddTestimonial}>
                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Client Name</label>
                        <input type="text" className="form-control" value={newTestimonial.name} onChange={(e) => setNewTestimonial({ ...newTestimonial, name: e.target.value })} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Star Rating (1–5)</label>
                        <select className="form-control" value={newTestimonial.rating} onChange={(e) => setNewTestimonial({ ...newTestimonial, rating: parseInt(e.target.value) })}>
                          {[5, 4, 3, 2, 1].map(r => <option key={r} value={r}>{r} Stars</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Review Text</label>
                      <textarea className="form-control" rows="3" value={newTestimonial.text} onChange={(e) => setNewTestimonial({ ...newTestimonial, text: e.target.value })} required />
                    </div>
                    <ImageUploader
                      label="Client Photo (optional)"
                      currentUrl={newTestimonial.photo}
                      token={token}
                      onUploaded={(url) => setNewTestimonial({ ...newTestimonial, photo: url })}
                    />
                    <button type="submit" className="btn btn-primary">Add Testimonial</button>
                  </form>
                </div>

                <div className="grid-2">
                  {testimonials.map((t) => (
                    <div key={t._id} className="card-glass" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                      <img
                        src={t.photo?.startsWith('/uploads') ? `http://localhost:5000${t.photo}` : (t.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=60')}
                        alt={t.name}
                        style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=60'; }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <strong>{t.name}</strong>
                            <div style={{ color: '#FBBF24', fontSize: '12px' }}>{'★'.repeat(t.rating || 5)}</div>
                          </div>
                          <button onClick={() => handleDeleteTestimonial(t._id)} className="btn btn-secondary" style={{ padding: '3px 8px', fontSize: '11px', color: 'red', borderColor: 'red' }}>Delete</button>
                        </div>
                        <p style={{ fontSize: '12px', color: 'var(--color-gray-text)', margin: '8px 0 0 0', fontStyle: 'italic' }}>"{t.text}"</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ═══════════════════════════════════════════════════════════ */}
            {/* PANEL 5: TEAM */}
            {activeTab === 'team' && (
              <div className="animate-fade-in">
                <div className="card-glass" style={{ marginBottom: '32px' }}>
                  <h2 style={{ fontSize: '18px', marginBottom: '20px' }}>Add Team Member</h2>
                  <form onSubmit={handleAddTeam}>
                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input type="text" className="form-control" value={newTeam.name} onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Designation / Role</label>
                        <input type="text" className="form-control" value={newTeam.designation} onChange={(e) => setNewTeam({ ...newTeam, designation: e.target.value })} required />
                      </div>
                    </div>
                    <ImageUploader
                      label="Profile Photo"
                      currentUrl={newTeam.photo}
                      token={token}
                      onUploaded={(url) => setNewTeam({ ...newTeam, photo: url })}
                    />
                    <button type="submit" className="btn btn-primary">Add Team Member</button>
                  </form>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '20px' }}>
                  {team.map((member) => (
                    <div key={member._id} className="card-glass" style={{ textAlign: 'center', padding: '24px 16px' }}>
                      <div style={{ position: 'relative', width: '80px', height: '80px', margin: '0 auto 12px', borderRadius: '50%', background: 'linear-gradient(135deg, #B21E24, #0D3B7A)', padding: '3px' }}>
                        <img
                          src={member.photo?.startsWith('/uploads') ? `http://localhost:5000${member.photo}` : (member.photo || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=80')}
                          alt={member.name}
                          style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=80'; }}
                        />
                      </div>
                      <h4 style={{ fontSize: '14px', margin: '0 0 4px 0', fontWeight: '700' }}>{member.name}</h4>
                      <p style={{ fontSize: '11px', color: 'var(--color-gray-text)', margin: '0 0 12px 0' }}>{member.designation}</p>
                      <button onClick={() => handleDeleteTeam(member._id)} className="btn btn-secondary" style={{ padding: '4px 12px', fontSize: '11px', color: 'red', borderColor: 'red', width: '100%' }}>Remove</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ═══════════════════════════════════════════════════════════ */}
            {/* PANEL 6: GALLERY */}
            {activeTab === 'gallery' && (
              <div className="animate-fade-in">
                <div className="card-glass" style={{ marginBottom: '32px' }}>
                  <h2 style={{ fontSize: '18px', marginBottom: '20px' }}>Upload Gallery Image</h2>
                  <form onSubmit={handleAddGallery}>
                    <ImageUploader
                      label="Gallery Photo"
                      currentUrl={newGallery.url}
                      token={token}
                      onUploaded={(url) => setNewGallery({ ...newGallery, url })}
                    />
                    <div className="form-group">
                      <label className="form-label">Caption (optional)</label>
                      <input type="text" className="form-control" placeholder="e.g. FBR Consultation Seminar 2024" value={newGallery.caption} onChange={(e) => setNewGallery({ ...newGallery, caption: e.target.value })} />
                    </div>
                    <button type="submit" className="btn btn-primary">Add to Gallery</button>
                  </form>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                  {gallery.map((item) => (
                    <div key={item._id} style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
                      <img
                        src={item.url?.startsWith('/uploads') ? `http://localhost:5000${item.url}` : item.url}
                        alt={item.caption || 'Gallery'}
                        style={{ width: '100%', height: '160px', objectFit: 'cover', display: 'block' }}
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=300'; }}
                      />
                      <div style={{ padding: '10px', background: '#fff' }}>
                        <div style={{ fontSize: '12px', color: 'var(--color-gray-text)', marginBottom: '8px' }}>{item.caption || 'No caption'}</div>
                        <button onClick={() => handleDeleteGallery(item._id)} className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '11px', color: 'red', borderColor: 'red', width: '100%' }}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ═══════════════════════════════════════════════════════════ */}
            {/* PANEL 7: BLOGS */}
            {activeTab === 'blogs' && (
              <div className="animate-fade-in">
                <div className="card-glass" style={{ marginBottom: '32px' }}>
                  <h2 style={{ fontSize: '18px', marginBottom: '20px' }}>Write New Blog Post</h2>
                  <form onSubmit={handleAddBlog}>
                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Article Title</label>
                        <input type="text" className="form-control" value={newBlog.title} onChange={(e) => setNewBlog({ ...newBlog, title: e.target.value })} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Category</label>
                        <select className="form-control" value={newBlog.category} onChange={(e) => setNewBlog({ ...newBlog, category: e.target.value })}>
                          <option>Tax Tips</option><option>Income Tax</option>
                          <option>Sales Tax</option><option>Business</option><option>FBR Updates</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Short Excerpt (shown in card)</label>
                      <textarea className="form-control" rows="2" value={newBlog.excerpt} onChange={(e) => setNewBlog({ ...newBlog, excerpt: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Full Article Content</label>
                      <textarea className="form-control" rows="6" value={newBlog.content} onChange={(e) => setNewBlog({ ...newBlog, content: e.target.value })} required />
                    </div>
                    <ImageUploader
                      label="Cover Image"
                      currentUrl={newBlog.image}
                      token={token}
                      onUploaded={(url) => setNewBlog({ ...newBlog, image: url })}
                    />
                    <button type="submit" className="btn btn-primary">Publish Blog Post</button>
                  </form>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {blogs.map((blog) => (
                    <div key={blog._id} className="card-glass" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                      <img
                        src={blog.image?.startsWith('/uploads') ? `http://localhost:5000${blog.image}` : blog.image}
                        alt={blog.title}
                        style={{ width: '100px', height: '80px', objectFit: 'cover', borderRadius: '10px', flexShrink: 0 }}
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=120'; }}
                      />
                      <div style={{ flex: 1 }}>
                        <span className="coming-soon-badge" style={{ marginBottom: '6px', display: 'inline-block' }}>{blog.category}</span>
                        <h4 style={{ fontSize: '15px', margin: '4px 0 4px 0', fontWeight: '700' }}>{blog.title}</h4>
                        <p style={{ fontSize: '12px', color: 'var(--color-gray-text)', margin: 0 }}>{blog.excerpt?.substring(0, 100)}...</p>
                      </div>
                      <button onClick={() => handleDeleteBlog(blog._id)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px', color: 'red', borderColor: 'red', flexShrink: 0 }}>Delete</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ═══════════════════════════════════════════════════════════ */}
            {/* PANEL 8: FAQs */}
            {activeTab === 'faqs' && (
              <div className="animate-fade-in">
                <div className="card-glass" style={{ marginBottom: '32px' }}>
                  <h2 style={{ fontSize: '18px', marginBottom: '20px' }}>Add FAQ Entry</h2>
                  <form onSubmit={handleAddFaq}>
                    <div className="form-group">
                      <label className="form-label">Question</label>
                      <input type="text" className="form-control" value={newFaq.question} onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Answer</label>
                      <textarea className="form-control" rows="4" value={newFaq.answer} onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })} required />
                    </div>
                    <button type="submit" className="btn btn-primary">Create FAQ</button>
                  </form>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {faqs.map((faq) => (
                    <div key={faq._id} className="card-glass" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                      <div style={{ flex: 1 }}>
                        <strong style={{ fontSize: '14px' }}>{faq.question}</strong>
                        <p style={{ fontSize: '12px', color: 'var(--color-gray-text)', margin: '6px 0 0 0' }}>{faq.answer}</p>
                      </div>
                      <button onClick={() => handleDeleteFaq(faq._id)} className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '11px', color: 'red', borderColor: 'red', flexShrink: 0 }}>Delete</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ═══════════════════════════════════════════════════════════ */}
            {/* PANEL 9: SITE SETTINGS */}
            {activeTab === 'cms' && (
              <div className="animate-fade-in">
                {settingsSaved && (
                  <div style={{ background: '#10B981', color: '#fff', padding: '12px 20px', borderRadius: '10px', marginBottom: '20px', fontWeight: '700', fontSize: '14px' }}>
                    ✓ Settings saved successfully!
                  </div>
                )}
                <form onSubmit={handleSaveSettings}>
                  {/* General Text Settings */}
                  <div className="card-glass" style={{ marginBottom: '24px' }}>
                    <h3 style={{ fontSize: '16px', marginBottom: '16px', color: 'var(--color-primary-dark)' }}>📢 Announcement & Hero Text</h3>
                    <div className="form-group">
                      <label className="form-label">Scrolling Announcement Bar Text</label>
                      <input type="text" className="form-control" value={settings.announcement || ''} onChange={(e) => setSettings({ ...settings, announcement: e.target.value })} />
                    </div>
                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Hero Heading</label>
                        <input type="text" className="form-control" value={settings.heroTitle || ''} onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Brand Name</label>
                        <input type="text" className="form-control" value={settings.brandName || ''} onChange={(e) => setSettings({ ...settings, brandName: e.target.value })} />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Hero Subtitle Text</label>
                      <textarea className="form-control" rows="2" value={settings.heroSubtitle || ''} onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })} />
                    </div>
                  </div>

                  {/* Contact Settings */}
                  <div className="card-glass" style={{ marginBottom: '24px' }}>
                    <h3 style={{ fontSize: '16px', marginBottom: '16px', color: 'var(--color-primary-dark)' }}>📞 Contact Information</h3>
                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Phone Number</label>
                        <input type="text" className="form-control" value={settings.contactPhone || ''} onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">WhatsApp Number</label>
                        <input type="text" className="form-control" value={settings.contactWhatsApp || ''} onChange={(e) => setSettings({ ...settings, contactWhatsApp: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input type="email" className="form-control" value={settings.contactEmail || ''} onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Office Address</label>
                        <input type="text" className="form-control" value={settings.contactAddress || ''} onChange={(e) => setSettings({ ...settings, contactAddress: e.target.value })} />
                      </div>
                    </div>
                  </div>

                  {/* Social Links */}
                  <div className="card-glass" style={{ marginBottom: '24px' }}>
                    <h3 style={{ fontSize: '16px', marginBottom: '16px', color: 'var(--color-primary-dark)' }}>🔗 Social Media Links</h3>
                    <div className="grid-2">
                      {['facebook', 'youtube', 'twitter', 'linkedin', 'whatsapp'].map(key => (
                        <div key={key} className="form-group">
                          <label className="form-label">{key.charAt(0).toUpperCase() + key.slice(1)} URL</label>
                          <input type="text" className="form-control" value={settings.socialLinks?.[key] || ''} onChange={(e) => setSettings({ ...settings, socialLinks: { ...settings.socialLinks, [key]: e.target.value } })} />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Google Map Settings */}
                  <div className="card-glass" style={{ marginBottom: '24px' }}>
                    <h3 style={{ fontSize: '16px', marginBottom: '16px', color: 'var(--color-primary-dark)' }}>📍 Google Map Coordinates</h3>
                    <div className="grid-3">
                      <div className="form-group">
                        <label className="form-label">Map Latitude</label>
                        <input type="text" className="form-control" placeholder="e.g. 31.5204" value={settings.mapLat || ''} onChange={(e) => setSettings({ ...settings, mapLat: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Map Longitude</label>
                        <input type="text" className="form-control" placeholder="e.g. 74.3587" value={settings.mapLng || ''} onChange={(e) => setSettings({ ...settings, mapLng: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Map Zoom level</label>
                        <input type="number" className="form-control" placeholder="e.g. 15" value={settings.mapZoom || ''} onChange={(e) => setSettings({ ...settings, mapZoom: e.target.value })} />
                      </div>
                    </div>
                  </div>

                  {/* Image Uploads */}
                  <div className="card-glass" style={{ marginBottom: '24px' }}>
                    <h3 style={{ fontSize: '16px', marginBottom: '16px', color: 'var(--color-primary-dark)' }}>🖼️ Section Images Upload</h3>
                    <div className="grid-2">
                      <div>
                        <ImageUploader label="Hero Banner Image" currentUrl={settings.heroImage} token={token} onUploaded={(url) => setSettings({ ...settings, heroImage: url })} />
                      </div>
                      <div>
                        <ImageUploader label="Website Logo" currentUrl={settings.logoUrl} token={token} onUploaded={(url) => setSettings({ ...settings, logoUrl: url })} />
                      </div>
                      <div>
                        <ImageUploader label="Favicon Image (.ico or .png)" currentUrl={settings.faviconUrl} token={token} onUploaded={(url) => setSettings({ ...settings, faviconUrl: url })} />
                      </div>
                      <div>
                        <ImageUploader label="Popular Products Section Image" currentUrl={settings.secPopularProductsImage} token={token} onUploaded={(url) => setSettings({ ...settings, secPopularProductsImage: url })} />
                      </div>
                      <div>
                        <ImageUploader label="Testimonials Section Image" currentUrl={settings.secTestimonialsImage} token={token} onUploaded={(url) => setSettings({ ...settings, secTestimonialsImage: url })} />
                      </div>
                      <div>
                        <ImageUploader label="Team Section Group Image" currentUrl={settings.secTeamImage} token={token} onUploaded={(url) => setSettings({ ...settings, secTeamImage: url })} />
                      </div>
                      <div>
                        <ImageUploader label="Blog Section Header Image" currentUrl={settings.secBlogImage} token={token} onUploaded={(url) => setSettings({ ...settings, secBlogImage: url })} />
                      </div>
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ padding: '14px 36px', borderRadius: '30px', fontSize: '15px', fontWeight: '700' }}>
                    💾 Save All Settings
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </main>

      {/* ─── Filing Detail Modal ──────────────────────────────────────── */}
      {selectedFiling && (
        <div className="lightbox-modal" onClick={() => setSelectedFiling(null)}>
          <div className="card-glass" onClick={(e) => e.stopPropagation()} style={{ backgroundColor: '#fff', maxWidth: '750px', width: '92%', maxHeight: '90vh', overflowY: 'auto', borderRadius: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid var(--color-light-bg)', paddingBottom: '16px', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', color: 'var(--color-primary-dark)', margin: 0 }}>Filing — Year {selectedFiling.year}</h2>
              <button onClick={() => setSelectedFiling(null)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#666' }}>×</button>
            </div>
            <div className="review-summary-box" style={{ background: 'var(--color-light-bg)', padding: '20px', borderRadius: '12px' }}>
              <div className="review-section">
                <h3 className="review-section-title">Personal Information</h3>
                {[
                  ['Full Name', selectedFiling.personalInfo?.fullName],
                  ['Date of Birth', selectedFiling.personalInfo?.dob],
                  ['CNIC', selectedFiling.personalInfo?.cnic],
                  ['Mobile', selectedFiling.personalInfo?.mobile],
                  ['Email', selectedFiling.personalInfo?.email],
                  ['Occupation', selectedFiling.personalInfo?.occupation],
                  ['Residency', `${selectedFiling.personalInfo?.residentStatus} (${selectedFiling.personalInfo?.nationality})`],
                ].map(([label, val]) => (
                  <div key={label} className="review-data-row">
                    <div className="review-data-label">{label}</div>
                    <div>{val || '—'}</div>
                  </div>
                ))}
              </div>
              <div className="review-section">
                <h3 className="review-section-title">Income Sources</h3>
                <div className="review-data-row"><div className="review-data-label">Types</div><div>{selectedFiling.incomeSources?.selectedTypes?.join(', ') || 'None'}</div></div>
                {selectedFiling.incomeSources?.salary?.annualSalary && (
                  <div className="review-data-row"><div className="review-data-label">Annual Salary</div><div>PKR {parseFloat(selectedFiling.incomeSources.salary.annualSalary).toLocaleString()}</div></div>
                )}
              </div>
              <div className="review-section">
                <h3 className="review-section-title">Tax Credits</h3>
                <div className="review-data-row"><div className="review-data-label">Qualifies</div><div>{selectedFiling.taxCredits?.qualifyRebates}</div></div>
              </div>
              <div className="review-section">
                <h3 className="review-section-title">Withholding Deductions</h3>
                <div>{selectedFiling.taxDeductions?.selectedTypes?.join(' · ') || 'None'}</div>
              </div>
            </div>
            <div style={{ textAlign: 'right', marginTop: '20px' }}>
              <button onClick={() => setSelectedFiling(null)} className="btn btn-secondary">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
