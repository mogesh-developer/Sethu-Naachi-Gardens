import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { FaHeart, FaPlus, FaEye, FaSpinner } from 'react-icons/fa6';
import { supabase } from '@/lib/supabase';
import ShareButton from '@/components/ShareButton';
import { toast } from 'react-hot-toast';

interface Plant {
  id: number;
  name: string;
  price: number;
  image_url: string;
}

interface CategoryConfig {
  title: string;
  gradient: string;
  heroImg: string;
  sourceTable: string;
  accentColor: string;
}

const CATEGORY_MAP: Record<string, CategoryConfig> = {
  'decor': {
    title: 'Decorative Plants',
    gradient: 'linear-gradient(135deg, #d4a373, #b7856a)',
    heroImg: 'https://images.unsplash.com/photo-1509937528035-ad76254b0356?q=80&w=2070&auto=format&fit=crop',
    sourceTable: 'decorative_plants',
    accentColor: '#d4a373'
  },
  'flower-plants': {
    title: 'Flowering Plants',
    gradient: 'linear-gradient(135deg, #f8a5c2, #f78fb3)',
    heroImg: 'https://images.unsplash.com/photo-1558293842-c0fd3db86157?q=80&w=1958&auto=format&fit=crop',
    sourceTable: 'flowers',
    accentColor: '#f78fb3'
  },
  'herbal': {
    title: 'Herbal & Medicinal',
    gradient: 'linear-gradient(135deg, #78e08f, #38ae67)',
    heroImg: 'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?q=80&w=2070&auto=format&fit=crop',
    sourceTable: 'herbal',
    accentColor: '#38ae67'
  },
  'indoor': {
    title: 'Indoor Plants',
    gradient: 'linear-gradient(135deg, #60a5fa, #3b82f6)',
    heroImg: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=80&w=1932&auto=format&fit=crop',
    sourceTable: 'indoor_plants',
    accentColor: '#3b82f6'
  },
  'outdoor': {
    title: 'Outdoor Trees',
    gradient: 'linear-gradient(135deg, #34d399, #059669)',
    heroImg: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=80&w=1932&auto=format&fit=crop',
    sourceTable: 'outdoor_trees',
    accentColor: '#059669'
  },
  'succulents': {
    title: 'Cacti & Succulents',
    gradient: 'linear-gradient(135deg, #f472b6, #db2777)',
    heroImg: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?q=80&w=1948&auto=format&fit=crop',
    sourceTable: 'cacti_succulents',
    accentColor: '#db2777'
  }
};

export default function CategoryDetailPage() {
  const { categoryName } = useParams<{ categoryName: string }>();
  const navigate = useNavigate();
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);

  const config = CATEGORY_MAP[categoryName || ''] || {
    title: 'Plants Collection',
    gradient: 'linear-gradient(135deg, #10b981, #047857)',
    heroImg: 'https://images.unsplash.com/photo-1470058869958-2a77ade41c02?q=80&w=2070&auto=format&fit=crop',
    sourceTable: 'products',
    accentColor: '#10b981'
  };

  useEffect(() => {
    AOS.init({ duration: 800, offset: 100, once: true });
    fetchCategoryProducts();
    fetchWishlist();
  }, [categoryName]);

  const fetchCategoryProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from(config.sourceTable)
        .select('*')
        .order('name');

      if (fetchError) throw fetchError;
      setPlants(data || []);
    } catch (err: any) {
      console.error('Error fetching category plants:', err);
      setError('Failed to load this collection.');
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlist = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const { data } = await supabase
        .from('wishlist')
        .select('product_id')
        .eq('user_id', session.user.id);
      
      if (data) {
        setWishlistIds(data.map(item => item.product_id));
      }
    }
  };

  const toggleWishlist = async (plant: Plant) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error('Please login to use wishlist');
      navigate('/login');
      return;
    }

    const isInWishlist = wishlistIds.includes(plant.id);

    try {
      if (isInWishlist) {
        const { error } = await supabase
          .from('wishlist')
          .delete()
          .eq('user_id', session.user.id)
          .eq('product_id', plant.id);

        if (error) throw error;
        setWishlistIds(prev => prev.filter(id => id !== plant.id));
        toast.success('Removed from wishlist');
      } else {
        const { error } = await supabase
          .from('wishlist')
          .insert({
            user_id: session.user.id,
            product_id: plant.id,
            product_name: plant.name,
            product_price: plant.price,
            image_url: plant.image_url,
            category: config.title,
            source_table: config.sourceTable
          });

        if (error) throw error;
        setWishlistIds(prev => [...prev, plant.id]);
        toast.success('Added to wishlist');
      }
    } catch (error: any) {
      console.error('Wishlist error:', error);
      toast.error(`Failed: ${error.message || "Unknown error"}`);
    }
  };

  const addToCart = async (plant: Plant) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error('Please login to add items to cart');
        navigate('/login');
        return;
      }

      const { error } = await supabase
        .from('cart')
        .insert([
          {
            user_id: session.user.id,
            plant_name: plant.name,
            price: plant.price,
            quantity: 1,
            subtotal: plant.price,
            image_url: plant.image_url
          }
        ]);

      if (error) throw error;
      toast.success(`${plant.name} added to cart!`);
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add to cart.');
    }
  };

  if (loading) {
    return (
      <div style={{ height: '80vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <FaSpinner className="icon-spin" style={{ fontSize: '2rem', color: config.accentColor, animation: 'spin 1s linear infinite' }} />
        <style>{` @keyframes spin { 100% { transform: rotate(360deg); } } `}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <h2>Unable to load collection.</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/categories')} style={{ marginTop: '20px', padding: '10px 20px', cursor: 'pointer' }}>Back to Categories</button>
      </div>
    );
  }

  return (
    <div className="container">
      <div 
        className="page-hero" 
        data-aos="fade-up"
        style={{ background: config.gradient }}
      >
        <img 
          src={config.heroImg}
          alt={config.title}
          style={{ objectFit: 'cover', opacity: 0.3, zIndex: 1, position: 'absolute', width: '100%', height: '100%' }}
        />
        <div className="hero-text">
          <h1>{config.title}</h1>
          <p style={{ fontSize: '1.2rem', opacity: 0.95 }}>Earthy collection from Sethu Naachi Garden</p>
        </div>
      </div>
      
      <div className="section-header" data-aos="fade-up">
        <h2>{config.title}</h2>
        <p style={{ color: '#888' }}>Freshly grown plants online</p>
      </div>
      
      <div className="product-grid">
        {plants.map((plant, index) => (
          <div key={plant.id} className="product-card" data-aos="fade-up" data-aos-delay={index * 50}>
            <div className="card-img-wrapper">
              <img 
                src={plant.image_url || '/placeholder-plant.jpg'} 
                alt={plant.name} 
                style={{ objectFit: 'cover', position: 'absolute', width: '100%', height: '100%' }}
              />
              
              <div className="card-actions">
                <button 
                  className={`action-btn ${wishlistIds.includes(plant.id) ? 'text-red-500 bg-red-50' : ''}`}
                  title="Add to Wishlist"
                  onClick={() => toggleWishlist(plant)}
                >
                  <FaHeart />
                </button>
                
                <button 
                  onClick={() => addToCart(plant)}
                  className="action-btn cart-btn" 
                  title="Add to Cart"
                  style={{ backgroundColor: config.accentColor, color: 'white' }}
                >
                  <FaPlus />
                </button>
                
                <Link to={`/product/${plant.id}?table=${config.sourceTable}`} className="action-btn" title="View Details">
                  <FaEye />
                </Link>

                <ShareButton productName={plant.name} productId={plant.id} table={config.sourceTable} />
              </div>
            </div>
            
            <div className="card-details">
              <div>
                <div className="plant-category" style={{ color: config.accentColor }}>{config.title}</div>
                <h3 style={{ fontFamily: 'var(--font-playfair)', fontSize: '1.1rem', fontWeight: 600 }}>{plant.name}</h3>
              </div>
              <div className="price-tag">₹{plant.price}</div>
            </div>
          </div>
        ))}
      </div>

      {plants.length === 0 && (
        <div style={{ textAlign: 'center', padding: '50px', color: '#666' }}>
          <p>Our collection is being curated. Check back soon!</p>
        </div>
      )}
    </div>
  );
}
