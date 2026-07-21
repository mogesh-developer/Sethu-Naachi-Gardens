'use client';

import { useState, useEffect, useRef } from 'react';
import { FaShareNodes, FaFacebook, FaXTwitter, FaWhatsapp, FaLink } from 'react-icons/fa6';
import { toast } from 'react-hot-toast';

interface ShareButtonProps {
  productName: string;
  productId: number | string;
  table?: string;
  productPrice?: number;
  productImage?: string;
}

export default function ShareButton({ 
  productName, 
  productId, 
  table = 'flowers',
  productPrice
}: ShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const shareUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/product/${productId}?table=${table}`
    : '';

  const shareMessage = `Check out ${productName}${productPrice ? ` - ₹${productPrice}` : ''} at Sethunaachi Nursery! 🌿\n\n${shareUrl}`;

  // Detect Android, mobile and close menu on outside click
  useEffect(() => {
    const userAgent = navigator.userAgent.toLowerCase();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsAndroid(/android/.test(userAgent));
    setIsMobile(/android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent));

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Use Web Share API (native Android share sheet)
  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: productName,
          text: shareMessage,
          url: shareUrl,
        });
        setIsOpen(false);
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error('Share failed:', error);
          toast.error('Share failed');
        }
      }
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    toast.success('Link copied to clipboard!');
    setIsOpen(false);
  };

  const shareLinks = [
    {
      name: 'WhatsApp',
      icon: <FaWhatsapp />,
      url: `https://wa.me/?text=${encodeURIComponent(shareMessage)}`,
      color: 'hover:text-green-500'
    },
    {
      name: 'Facebook',
      icon: <FaFacebook />,
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      color: 'hover:text-blue-600'
    },
    {
      name: 'X (Twitter)',
      icon: <FaXTwitter />,
      url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareMessage)}`,
      color: 'hover:text-black'
    }
  ];

  // For Android, show native share first, then social options
  const displayShareButton = isAndroid && navigator.share;

  return (
    <div className="relative inline-block w-full sm:w-auto" ref={menuRef}>
      <button 
        className="action-btn w-full sm:w-auto" 
        title="Share Product"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          
          if (isAndroid && 'share' in navigator) {
            handleNativeShare();
          } else {
            setIsOpen(!isOpen);
          }
        }}
        type="button"
      >
        <FaShareNodes />
      </button>

      {/* Mobile Responsive Share Menu */}
      {isOpen && (
        <>
          {/* Mobile: Full Screen Overlay Menu */}
          {isMobile && (
            <div className="fixed inset-0 z-40 sm:hidden" onClick={() => setIsOpen(false)} />
          )}
          
          {/* Desktop: Dropdown Menu | Mobile: Bottom Sheet */}
          <div className={`
            ${isMobile 
              ? 'fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl animate-in slide-in-from-bottom duration-300' 
              : 'absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 rounded-lg animate-in fade-in zoom-in duration-200'
            }
            bg-white shadow-xl border border-gray-100
            ${isMobile ? 'p-4 max-h-[60vh] overflow-y-auto' : 'p-3 min-w-[220px]'}
          `}>
            {/* Header for Mobile */}
            {isMobile && (
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">Share {productName}</h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-500 hover:text-gray-700 text-lg"
                >
                  ✕
                </button>
              </div>
            )}
            
            {/* Social Media Links */}
            <div className={`
              flex gap-2 pb-3 border-b border-gray-100
              ${isMobile ? 'justify-around' : 'justify-center'}
            `}>
              {shareLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`
                    p-3 rounded-full hover:bg-gray-100 transition-colors text-gray-600 ${link.color}
                    ${isMobile ? 'w-14 h-14 flex items-center justify-center' : ''}
                  `}
                  title={`Share on ${link.name}`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className={isMobile ? 'text-2xl' : ''}>{link.icon}</span>
                </a>
              ))}
            </div>
            
            {/* Action Buttons */}
            <div className={`
              flex gap-2 pt-3
              ${isMobile ? 'flex-col' : ''}
            `}>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleCopy();
                }}
                className={`
                  p-3 rounded-lg hover:bg-gray-100 transition-colors text-gray-600 hover:text-gray-900 font-medium flex items-center justify-center gap-2
                  ${isMobile ? 'flex-1 text-base border border-gray-200' : 'flex-1 text-sm'}
                `}
                title="Copy Link"
                type="button"
              >
                <FaLink className={isMobile ? 'text-lg' : 'text-xs'} /> 
                <span>{isMobile ? 'Copy Link' : 'Copy'}</span>
              </button>
              
              {'share' in navigator && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleNativeShare();
                  }}
                  className={`
                    p-3 rounded-lg bg-gray-900 text-white transition-colors font-medium hover:bg-black flex items-center justify-center gap-2
                    ${isMobile ? 'flex-1 text-base' : 'flex-1 text-sm'}
                  `}
                  title="Share via More Apps"
                  type="button"
                >
                  <FaShareNodes className={isMobile ? 'text-lg' : 'text-xs'} />
                  <span>{isMobile ? 'More Apps' : 'More'}</span>
                </button>
              )}
            </div>
            
            {/* Arrow for Desktop Only */}
            {!isMobile && (
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white rotate-45 border-r border-b border-gray-100"></div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
