import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { FaTimes, FaTag, FaBoxOpen, FaInfoCircle } from 'react-icons/fa';
import './AnnouncementSystem.css';

interface Announcement {
  id: string;
  title: string;
  message: string;
  type: 'offer' | 'stock' | 'info';
}

export default function AnnouncementSystem() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [visible, setVisible] = useState(true);

  const checkAnnouncements = async () => {
    try {
      const { data } = await supabase
        .from('announcements')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (data && data.length > 0) {
        const dismissed = JSON.parse(localStorage.getItem('dismissed_announcements') || '[]');
        const newAnnouncements = data.filter((a: Announcement) => !dismissed.includes(a.id));
        
        setAnnouncements(newAnnouncements);
        if (newAnnouncements.length > 0) setVisible(true);
      }
    } catch (error) {
      console.error('Error checking announcements:', error);
    }
  };

  useEffect(() => {
    checkAnnouncements();
    
    // Subscribe to realtime changes
    const channel = supabase
      .channel('public:announcements')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, () => {
        checkAnnouncements();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const dismiss = (id: string) => {
    const dismissed = JSON.parse(localStorage.getItem('dismissed_announcements') || '[]');
    localStorage.setItem('dismissed_announcements', JSON.stringify([...dismissed, id]));
    setAnnouncements(prev => prev.filter(a => a.id !== id));
  };

  const getGradientClass = (type: string) => {
    switch (type) {
      case 'offer': return 'gradient-offer';
      case 'stock': return 'gradient-stock';
      default: return 'gradient-info';
    }
  };

  if (!visible || announcements.length === 0) return null;

  return (
    <div className="announcement-wrapper">
      
      {/* Debug Button (Dev only) */}
      {import.meta.env.DEV && (
        <button 
          onClick={() => {
            localStorage.removeItem('dismissed_announcements');
            window.location.reload();
          }}
          className="debug-btn"
        >
          Reset Debug
        </button>
      )}

      {announcements.map((item, index) => (
        <div 
          key={item.id}
          className="announcement-item"
          style={{ 
            animationDelay: `${index * 150}ms`,
            opacity: 0, 
            animation: `slideIn 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards ${index * 150}ms`
          }}
        >
          {/* Glass Card */}
          <div className="glass-card">
            
            {/* Icon Box */}
            <div className={`icon-box ${getGradientClass(item.type)}`}>
              <span className="icon-svg">
                {item.type === 'offer' ? <FaTag /> : 
                 item.type === 'stock' ? <FaBoxOpen /> : <FaInfoCircle />}
              </span>
            </div>
            
            {/* Content */}
            <div className="content">
              <h4 className="title">{item.title}</h4>
              <p className="message">{item.message}</p>
            </div>

            {/* Close Button */}
            <button 
              onClick={() => dismiss(item.id)}
              className="close-btn"
              aria-label="Dismiss"
            >
              <FaTimes size={12} />
            </button>

            {/* Decorative Shimmer */}
            <div className="shimmer-line" />
          </div>
        </div>
      ))}
    </div>
  );
}