import React, { useEffect, useState, useRef } from 'react';
import { API_BASE } from '../context/AuthContext';

// ─── CUSTOM CURSOR ───────────────────────────────────────────────────────────
export const CustomCursor = () => {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [trail, setTrail] = useState({ x: -100, y: -100 });
  const [hovered, setHovered] = useState(false);
  const [hidden, setHidden] = useState(true);
  
  const requestRef = useRef();
  const targetRef = useRef({ x: -100, y: -100 });
  const trailRef = useRef({ x: -100, y: -100 });

  useEffect(() => {
    // Hide cursor on touch devices to avoid broken visual flows
    const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    if (isTouch) return;

    setHidden(false);

    const onMouseMove = (e) => {
      targetRef.current = { x: e.clientX, y: e.clientY };
      setPosition({ x: e.clientX, y: e.clientY });
    };

    const onMouseLeave = () => setHidden(true);
    const onMouseEnter = () => setHidden(false);

    const onMouseOver = (e) => {
      const target = e.target;
      const isInteractive = 
        target.tagName === 'A' || 
        target.tagName === 'BUTTON' || 
        target.closest('a') || 
        target.closest('button') || 
        target.closest('.interactive-hover') ||
        target.getAttribute('role') === 'button';
      
      setHovered(!!isInteractive);
    };

    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);
    window.addEventListener('mouseover', onMouseOver);

    // Smooth trail animation using requestAnimationFrame
    const animateTrail = () => {
      const speed = 0.15; // lerp factor
      trailRef.current.x += (targetRef.current.x - trailRef.current.x) * speed;
      trailRef.current.y += (targetRef.current.y - trailRef.current.y) * speed;
      setTrail({ x: trailRef.current.x, y: trailRef.current.y });
      requestRef.current = requestAnimationFrame(animateTrail);
    };
    
    requestRef.current = requestAnimationFrame(animateTrail);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      window.removeEventListener('mouseover', onMouseOver);
      cancelAnimationFrame(requestRef.current);
    };
  }, []);

  if (hidden) return null;

  return (
    <>
      <div 
        className={`custom-cursor-dot ${hovered ? 'hover' : ''}`}
        style={{ left: `${position.x}px`, top: `${position.y}px` }}
      />
      <div 
        className={`custom-cursor-circle ${hovered ? 'hover' : ''}`}
        style={{ left: `${trail.x}px`, top: `${trail.y}px` }}
      />
    </>
  );
};


// ─── FLOATING WHATSAPP BUTTON ────────────────────────────────────────────────
export const WhatsAppFloatingButton = () => {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const fetchWhatsApp = async () => {
      try {
        const res = await fetch(`${API_BASE}/cms/settings`);
        if (res.ok) {
          const data = await res.json();
          setSettings(data);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchWhatsApp();
  }, []);

  const waNumber = settings?.contactWhatsApp || '923001234567';
  const waUrl = `https://wa.me/${waNumber.replace(/\+/g, '').replace(/\s/g, '')}?text=Hi%20Digitax,%20I%20want%20to%20file%20my%20taxes.`;

  return (
    <a 
      href={waUrl} 
      target="_blank" 
      rel="noopener noreferrer" 
      className="whatsapp-float-btn"
      aria-label="Chat with Digitax on WhatsApp"
    >
      <svg viewBox="0 0 24 24" width="28" height="28" fill="#fff">
        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.498 1.456 5.429 1.457 5.714 0 10.365-4.65 10.368-10.366.003-2.768-1.07-5.371-3.02-7.323C17.472 1.97 14.869.897 12.01.897c-5.719 0-10.37 4.65-10.373 10.37 0 1.9.499 3.755 1.446 5.353L2.09 21.84l5.557-1.458h.001zm10.741-7.234c-.29-.144-1.711-.844-1.977-.94-.266-.097-.461-.144-.656.144-.19.288-.741.94-.908 1.133-.167.19-.332.215-.622.072-.29-.144-1.222-.449-2.327-1.434-.86-.764-1.44-1.71-1.609-2-.167-.288-.018-.445.127-.589.13-.129.29-.336.435-.503.144-.167.192-.288.29-.48.097-.19.047-.36-.026-.503-.072-.143-.656-1.577-.9-2.169-.236-.57-.477-.492-.656-.501-.17-.008-.364-.01-.559-.01s-.513.072-.782.36c-.269.288-1.025.997-1.025 2.429 0 1.433 1.042 2.815 1.188 3.007.145.19 2.051 3.109 4.97 4.368.694.3 1.236.479 1.658.613.698.222 1.332.19 1.833.115.559-.084 1.711-.698 1.952-1.371.24-.672.24-1.25.17-1.371-.07-.123-.266-.217-.559-.362z"/>
      </svg>
      <span className="whatsapp-tooltip">💬 Chat with us</span>
    </a>
  );
};


// ─── FLOATING ACTIVITY NOTIFICATION ─────────────────────────────────────────
export const ActivityFloatingWidget = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  const list = [
    { name: 'Ayesha Khan — Karachi', action: 'registered new NTN Profile', time: '12 sec ago' },
    { name: 'Kamran Siddiqui — Lahore', action: 'filed Income Tax Return', time: '1 min ago' },
    { name: 'Zainab Ahmed — Islamabad', action: 'filed PRA Sales Tax Return', time: '3 min ago' },
    { name: 'Bilal Malik — Faisalabad', action: 'completed SECP incorporation', time: '4 min ago' },
    { name: 'Dr. Tariq Mahmood — Rawalpindi', action: 'filed Salaried Return', time: '6 min ago' },
    { name: 'Digitax Bot', action: '184 taxpayers are live on IRIS portal', time: 'LIVE' },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      // Slide out, change index, slide in
      setVisible(false);
      setTimeout(() => {
        setActiveIdx((prev) => (prev + 1) % list.length);
        setVisible(true);
      }, 500); // match fade out transition
    }, 7000);

    return () => clearInterval(interval);
  }, []);

  const activeItem = list[activeIdx];

  return (
    <div className={`activity-float-card ${visible ? 'slide-in' : 'slide-out'}`}>
      <div className="activity-pulse-dot" />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: '800', fontSize: '12.5px', color: 'var(--color-primary-dark)', display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
          <span>{activeItem.name}</span>
          <span style={{ color: '#10B981', fontSize: '10px', fontWeight: '800' }}>{activeItem.time}</span>
        </div>
        <div style={{ fontSize: '11.5px', color: 'var(--color-gray-text)', marginTop: '2px', fontWeight: '500' }}>
          {activeItem.action}
        </div>
      </div>
    </div>
  );
};
