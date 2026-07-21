import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaXmark, FaArrowRight } from 'react-icons/fa6';
import './BannerDisplay.css';

interface Banner {
  id: string;
  title: string;
  description: string;
  discount: string;
  bg_color: string;
  text_color: string;
  button_text: string;
  button_color: string;
  emoji: string;
  position: string;
  size: string;
  animation: string;
  image_url?: string;
  use_as_background?: boolean;
  link: string;
}

interface BannerDisplayProps {
  banners: Banner[];
  position: string;
}

export default function BannerDisplay({ banners, position }: BannerDisplayProps) {
  const [isVisible, setIsVisible] = useState(true);
  
  const filteredBanners = banners.filter(b => b.position === position);

  if (!isVisible || filteredBanners.length === 0) return null;

  return (
    <>
      {filteredBanners.map(banner => (
        <div 
          key={banner.id}
          className={`banner-container ${banner.size} ${banner.animation} ${position === 'floating' ? 'floating-banner' : ''}`}
          style={{ 
            backgroundColor: banner.bg_color, 
            backgroundImage: banner.use_as_background && banner.image_url 
              ? `linear-gradient(135deg, rgba(0,0,0,0.6), rgba(0,0,0,0.2)), url(${banner.image_url})` 
              : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            color: banner.text_color,
          }}
        >
          {position === 'floating' && (
            <button 
              onClick={() => setIsVisible(false)}
              className="close-btn"
              aria-label="Close banner"
            >
              <FaXmark size={14} />
            </button>
          )}
          
          <div className="banner-content">
            <div className="flex items-center gap-3 mb-3">
              <div className="emoji-container">{banner.emoji}</div>
              {banner.discount && (
                <div className="modern-badge">
                  {banner.discount}
                </div>
              )}
            </div>
            
            <h3 className="banner-title">{banner.title}</h3>
            <p className="banner-desc">{banner.description}</p>
            
            <Link 
              to={banner.link || '/categories'}
              className="premium-btn"
              style={{ 
                '--btn-color': banner.button_color
              } as React.CSSProperties}
            >
              <span className="btn-text">{banner.button_text}</span>
              <span className="btn-icon">
                <FaArrowRight />
              </span>
            </Link>
          </div>

          {banner.image_url && !banner.use_as_background && (
            <div className="banner-image-wrapper">
              <img src={banner.image_url} alt={banner.title} />
            </div>
          )}
        </div>
      ))}
    </>
  );
}