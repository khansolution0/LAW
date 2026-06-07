import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { API_BASE } from '../context/AuthContext';
import SEO from '../components/SEO';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const BlogDetail = () => {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/cms/blogs`);
        if (res.ok) {
          const allBlogs = await res.json();
          const active = allBlogs.find(b => b._id === id);
          setBlog(active);
          
          // Get other blogs from the same category or recent ones
          if (active) {
            const list = allBlogs.filter(b => b._id !== id);
            const matchingCat = list.filter(b => b.category === active.category);
            setRelated(matchingCat.length > 0 ? matchingCat.slice(0, 3) : list.slice(0, 3));
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogData();
  }, [id]);

  const imgUrl = (src, fallback = '/media__1780830896980.png') => {
    if (!src) return fallback;
    if (src.startsWith('http')) return src;
    if (src.startsWith('/uploads')) return `http://localhost:5000${src}`;
    return src;
  };

  if (loading) {
    return (
      <div style={{ background: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <div className="loader-container" style={{ flex: 1 }}><div className="loader"></div></div>
        <Footer />
      </div>
    );
  }

  if (!blog) {
    return (
      <div style={{ background: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ flex: 1, padding: '80px 0', textAlign: 'center' }}>
          <h2>Article Not Found</h2>
          <p>The FBR tax guide you are looking for does not exist or has been deleted.</p>
          <Link to="/blog" className="btn btn-primary" style={{ marginTop: '20px', borderRadius: '30px' }}>Back to Blogs</Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <SEO 
        title={`${blog.title} — DIGITAX Blog`}
        description={blog.excerpt}
        ogTitle={blog.title}
        ogDesc={blog.excerpt}
        ogImage={imgUrl(blog.image)}
      />
      <Navbar />

      <main style={{ flex: 1, padding: '50px 0' }}>
        <article className="container" style={{ maxWidth: '900px' }}>
          {/* Category & Date */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
            <span className="blog-cat-badge" style={{ position: 'static' }}>{blog.category}</span>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>
              Published: {new Date(blog.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          </div>

          {/* Heading */}
          <h1 style={{ fontSize: '36px', fontWeight: '800', lineHeight: '1.3', color: 'var(--color-primary-dark)', marginBottom: '24px' }}>
            {blog.title}
          </h1>

          {/* Featured Image */}
          <div style={{ borderRadius: '16px', overflow: 'hidden', marginBottom: '36px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
            <img 
              src={imgUrl(blog.image)} 
              alt={blog.title} 
              style={{ width: '100%', maxHeight: '450px', objectFit: 'cover' }}
              onError={(e) => { e.target.src = '/media__1780830896980.png'; }}
            />
          </div>

          {/* Body Content */}
          <div 
            className="blog-content"
            style={{ 
              background: '#fff', 
              padding: '40px', 
              borderRadius: '16px', 
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
              fontSize: '16px',
              lineHeight: '1.8',
              color: '#334155'
            }}
          >
            {/* Split paragraphs to make it look like a real blog post */}
            {blog.content.split('\n\n').map((para, i) => (
              <p key={i} style={{ marginBottom: '20px' }}>{para}</p>
            ))}
          </div>

          {/* Related Articles row */}
          {related.length > 0 && (
            <div style={{ marginTop: '60px', borderTop: '2px solid var(--color-light-bg)', paddingTop: '40px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--color-primary-dark)', marginBottom: '24px' }}>
                Related Tax Guides
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '24px' }}>
                {related.map(item => (
                  <Link to={`/blog/${item._id}`} key={item._id} style={{ display: 'block', textDecoration: 'none' }}>
                    <div className="blog-card" style={{ height: '100%' }}>
                      <div className="blog-card-img-wrap" style={{ height: '130px' }}>
                        <img 
                          src={imgUrl(item.image)} 
                          alt={item.title} 
                          className="blog-card-img" 
                          onError={(e) => { e.target.src = '/media__1780830896980.png'; }}
                        />
                      </div>
                      <div className="blog-card-body" style={{ padding: '16px' }}>
                        <h4 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--color-primary-dark)', lineHeight: '1.4', margin: '0 0 6px 0', height: '40px', overflow: 'hidden' }}>
                          {item.title}
                        </h4>
                        <p style={{ fontSize: '12px', color: 'var(--color-gray-text)', margin: 0, height: '36px', overflow: 'hidden' }}>
                          {item.excerpt}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </article>
      </main>

      <Footer />
    </div>
  );
};

export default BlogDetail;
