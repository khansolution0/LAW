import React, { useEffect, useState } from 'react';
import { API_BASE } from '../context/AuthContext';

const AnnouncementBar = () => {
  const [text, setText] = useState('File your tax return now | NTN Registration open | Deadline approaching - avoid FBR penalties!');

  useEffect(() => {
    const fetchAnnouncement = async () => {
      try {
        const res = await fetch(`${API_BASE}/cms/settings`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.announcement) {
            setText(data.announcement);
          }
        }
      } catch (err) {
        console.error('Failed to load announcement bar text:', err);
      }
    };
    fetchAnnouncement();
  }, []);

  return (
    <div className="announcement-bar">
      <div className="announcement-marquee">
        <span className="announcement-item">{text}</span>
        <span className="announcement-item">{text}</span>
        <span className="announcement-item">{text}</span>
        <span className="announcement-item">{text}</span>
      </div>
    </div>
  );
};

export default AnnouncementBar;
