import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE } from '../context/AuthContext';
import SEO from '../components/SEO';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const BlogList = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Tax Tips', 'Income Tax', 'Sales Tax', 'Business', 'FBR Updates'];

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await fetch(`${API_BASE}/cms/blogs`);
        if (res.ok) {
          setBlogs(await res.json());
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  const imgUrl = (src, fallback = '/media__1780830896980.png') => {
    if (!src) return fallback;
    if (src.startsWith('http')) return src;
    if (src.startsWith('/uploads')) return `http://localhost:5000${src}`;
    return src;
  };

  const filteredBlogs = blogs.filter(blog => {
    const matchesSearch = blog.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          blog.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || blog.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <SEO 
        title="Official Tax Guides & Blog Updates — DIGITAX"
        description="Stay updated with the latest FBR rules, income tax slabs, sales tax updates, SECP guidelines, and business finance guides in Pakistan."
      />
      <Navbar />

      <main style={{ flex: 1, padding: '60px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <span className="section-badge">📰 DIGITAX BLOG</span>
            <h1 className="section-title" style={{ marginTop: '10px' }}>Tax Guides &amp; Insights</h1>
            <p className="section-sub">Expert advice, calculations, and rules decoded for Pakistani taxpayers.</p>
          </div>

          {/* Filters & Search Row */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            gap: '20px', 
            marginBottom: '40px',
            flexWrap: 'wrap'
          }}>
            {/* Categories */}
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', maxWidth: '100%' }}>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className="btn"
                  style={{
                    padding: '8px 18px',
                    borderRadius: '20px',
                    fontSize: '13px',
                    fontWeight: '700',
                    border: '1px solid var(--color-light-bg)',
                    background: selectedCategory === cat ? 'var(--color-primary)' : '#fff',
                    color: selectedCategory === cat ? '#fff' : 'var(--color-primary-dark)',
                    transition: 'all 0.2s',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search */}
            <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
              <input
                type="text"
                placeholder="🔍 Search tax articles..."
                className="form-control"
                style={{ borderRadius: '25px', paddingLeft: '20px', border: '1px solid #cbd5e1' }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="loader-container"><div className="loader"></div></div>
          ) : (
            <>
              {filteredBlogs.length > 0 ? (
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', 
                  gap: '30px' 
                }}>
                  {filteredBlogs.map((blog) => (
                    <div key={blog._id} className="blog-card">
                      <div className="blog-card-img-wrap">
                        <img
                          src={imgUrl(blog.image)}
                          alt={blog.title}
                          className="blog-card-img"
                          onError={(e) => { e.target.src = '/media__1780830896980.png'; }}
                        />
                        <span className="blog-cat-badge">{blog.category}</span>
                      </div>
                      <div className="blog-card-body">
                        <h3 className="blog-card-title" style={{ fontSize: '18px', height: '50px', overflow: 'hidden' }}>{blog.title}</h3>
                        <p className="blog-card-excerpt" style={{ height: '72px', overflow: 'hidden' }}>{blog.excerpt}</p>
                        <Link 
                          to={`/blog/${blog._id}`} 
                          className="btn" 
                          style={{ 
                            padding: '8px 20px', 
                            background: 'transparent', 
                            border: '1px solid var(--color-primary)', 
                            color: 'var(--color-primary)',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: '700',
                            marginTop: '16px',
                            display: 'inline-block'
                          }}
                        >
                          Read Article →
                        </Link>
                      </div>
                      <div className="blog-card-footer">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '10px', fontWeight: '800' }}>D</div>
                          <span style={{ fontSize: '11px', color: '#6B7280' }}>Digitax Legal</span>
                        </div>
                        <span style={{ fontSize: '11px', color: '#9CA3AF' }}>
                          {new Date(blog.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-gray-text)' }}>
                  <h3>No articles match your criteria.</h3>
                  <p>Try searching for other terms or choosing a different category.</p>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BlogList;
