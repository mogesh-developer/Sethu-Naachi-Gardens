import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AOS from "aos";
import { FaHeart, FaPlus, FaEye } from "react-icons/fa6";
import { supabase } from "@/lib/supabase";
import BannerDisplay from "@/components/BannerDisplay";
import LocationMap from "@/components/LocationMap";
import ShareButton from "@/components/ShareButton";
import { toast } from 'react-hot-toast';

// Type definition for plant products
interface Plant {
  id: number;
  name: string;
  price: number;
  image_url: string;
  category: string;
}

export default function Home() {
  const navigate = useNavigate();
  const [plants, setPlants] = useState<Plant[]>([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 1,
      image: "https://images.unsplash.com/photo-1470058869958-2a77ade41c02?q=80&w=2070&auto=format&fit=crop",
      title: "Sethunaachi <br /> <span class='highlight'>Nursery Garden</span>",
      subtitle: "Buy premium plants online. Delivered to your doorstep.",
      cta: "Shop Now",
      link: "/categories"
    },
    {
      id: 2,
      image: "https://images.unsplash.com/photo-1463936575829-25148e1db1b8?q=80&w=2090&auto=format&fit=crop",
      title: "Bloom with <br /> <span class='highlight'>Elegance</span>",
      subtitle: "Discover our exclusive collection of flowering plants.",
      cta: "View Flowers",
      link: "/categories/flowers"
    },
    {
      id: 3,
      image: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?q=80&w=1973&auto=format&fit=crop",
      title: "Green <br /> <span class='highlight'>Sanctuary</span>",
      subtitle: "Transform your living space with air-purifying indoor plants.",
      cta: "Go Green",
      link: "/categories/indoor"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    AOS.init({ 
      duration: 400, 
      offset: 0, 
      once: true, 
      easing: 'ease-out-cubic' 
    });
    fetchPlants();
    fetchBanners();
    fetchWishlist();

    const channel = supabase
      .channel('banners_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'banners'
        },
        () => {
          fetchBanners();
        }
      )
      .subscribe();

    // Add structured data for SEO
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: "Sethunaachi Nursery Garden",
      image: "https://sethunaachi.shop/icon.png",
      "@id": "https://sethunaachi.shop",
      url: "https://sethunaachi.shop",
      telephone: "+91-9626371612",
      priceRange: "₹₹",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Sivagangai Main Road",
        addressLocality: "Thiruppathur",
        addressRegion: "Tamil Nadu",
        postalCode: "630211",
        addressCountry: "IN",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 9.843,
        longitude: 78.4809,
      },
      hasMap: "https://share.google/Jhjy91954YNklehjg",
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "08:00",
        closes: "20:00",
      },
      sameAs: [
        "https://www.facebook.com/yourpage",
        "https://www.instagram.com/yourpage",
      ],
      areaServed: [
        { "@type": "City", name: "Sivagangai" },
        { "@type": "City", name: "Thiruppathur" },
        { "@type": "City", name: "Madurai" },
        { "@type": "City", name: "Melur" },
        { "@type": "City", name: "Eriyur" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Plant Products",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Product",
              name: "Wholesale Rose Plants",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Product",
              name: "Indoor Plants",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Product",
              name: "Outdoor Plants",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Product",
              name: "Herbal Plants",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Product",
              name: "Flower Plants",
            },
          },
        ],
      },
    });
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchWishlist = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const { data } = await supabase
        .from('wishlist')
        .select('product_id')
        .eq('user_id', session.user.id)
        .eq('source_table', 'products');
      
      if (data) {
        setWishlistIds(data.map(item => item.product_id));
      }
    }
  };

  const toggleWishlist = async (plant: Plant) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error("Please login to use wishlist");
      navigate("/login");
      return;
    }

    const isInWishlist = wishlistIds.includes(plant.id);

    try {
      if (isInWishlist) {
        const { error } = await supabase
          .from("wishlist")
          .delete()
          .eq("user_id", session.user.id)
          .eq("product_id", plant.id)
          .eq("source_table", "products");

        if (error) throw error;
        setWishlistIds(prev => prev.filter(id => id !== plant.id));
        toast.success("Removed from wishlist");
      } else {
        const { error } = await supabase
          .from("wishlist")
          .insert([
            {
              user_id: session.user.id,
              product_name: plant.name,
              product_price: plant.price,
              image_url: plant.image_url,
              category: plant.category,
              product_id: plant.id,
              source_table: "products"
            }
          ]);

        if (error) throw error;
        setWishlistIds(prev => [...prev, plant.id]);
        toast.success("Added to wishlist");
      }
    } catch (error: any) {
      console.error("Error updating wishlist:", error);
      toast.error(`Failed: ${error.message || "Unknown error"}`);
    }
  };

  const fetchBanners = async () => {
    try {
      const { data } = await supabase
        .from('banners')
        .select('*')
        .eq('is_active', true);
      
      if (data) {
        setBanners(data as any);
      }
    } catch (error) {
      console.error('Error fetching banners:', error);
    }
  };

  const fetchPlants = async () => {
    try {
      console.log("Fetching products from Supabase...");
      const { data, error } = await supabase.from("products").select("*");

      if (error) throw error;

      if (data && data.length > 0) {
        setPlants(data);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (plant: Plant) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/login");
      return;
    }

    try {
      const { error } = await supabase
        .from("cart")
        .insert([
          {
            user_id: session.user.id,
            plant_name: plant.name,
            price: plant.price,
            quantity: 1,
            subtotal: plant.price,
            image_url: plant.image_url,
          },
        ]);

      if (error) throw error;
      toast.success(`${plant.name} added to cart!`);
    } catch (error: any) {
      console.error("Error adding to cart:", error);
      toast.error(`Failed to add to cart: ${error.message || "Please try again."}`);
    }
  };

  if (loading) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p>Loading...</p>
      </main>
    );
  }

  return (
    <main>
      <BannerDisplay banners={banners} position="top" />
        
        {/* SEO Content - Hidden but crawlable */}
        <div style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", overflow: "hidden" }}>
          <h1>Sethunaachi Nursery Garden - Best Plants in Sivagangai, Thiruppathur, Madurai</h1>
          <p>
            Welcome to Sethunaachi Nursery Garden, your trusted source for premium quality plants in Sivagangai, Thiruppathur, Madurai, Melur, and Eriyur.
          </p>
        </div>

        {/* Hero Section */}
        <section className='hero-section' data-aos='fade-up'>
          <div className='main-carousel relative w-full h-full overflow-hidden'>
            {slides.map((slide, index) => (
              <div
                key={slide.id}
                className={`carousel-cell ${index === currentSlide ? 'active' : ''}`}
              >
                <img
                  src={slide.image}
                  alt={slide.title.replace(/<[^>]*>?/gm, '')}
                  style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute" }}
                />
                <div className='hero-content'>
                  <h1 
                    style={{ fontFamily: "var(--font-playfair)" }}
                    dangerouslySetInnerHTML={{ __html: slide.title }}
                  />
                  <p>{slide.subtitle}</p>
                  <Link to={slide.link} className='cta-btn'>
                    {slide.cta}
                  </Link>
                </div>
              </div>
            ))}

            {/* Indicators */}
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-30 flex items-center gap-2">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className={`rounded-full transition-all duration-500 ${
                    idx === currentSlide 
                      ? 'w-8 h-1.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.3)]' 
                      : 'w-1.5 h-1.5 bg-white/50 hover:bg-white/80 backdrop-blur-sm'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>
          
          <div style={{ position: 'absolute', bottom: '0', left: 0, right: 0, zIndex: 10 }}>
            <BannerDisplay banners={banners} position="hero" />
          </div>
        </section>

        <style>{`
          .hero-scroll-indicator {
            display: none;
          }
          @media (max-width: 768px) {
            .hero-scroll-indicator {
              position: absolute;
              bottom: 90px;
              left: 50%;
              transform: translateX(-50%);
              display: flex;
              flex-direction: column;
              align-items: center;
              color: white;
              z-index: 20;
              font-size: 0.9rem;
              font-weight: 500;
              text-shadow: 0 2px 4px rgba(0,0,0,0.3);
              animation: fadeIn 1.5s ease-out;
            }
            .animate-bounce {
              margin-top: 5px;
              animation: bounce 2s infinite;
            }
            @keyframes bounce {
              0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
              40% { transform: translateY(-10px); }
              60% { transform: translateY(-5px); }
            }
            @keyframes fadeIn {
              from { opacity: 0; transform: translate(-50%, 20px); }
              to { opacity: 1; transform: translate(-50%, 0); }
            }
          }
        `}</style>

        <BannerDisplay banners={banners} position="middle" />

        {/* Product Grid */}
        <div className='container'>
          <div className='section-header' data-aos='fade-up'>
            <h2 style={{ fontFamily: "var(--font-playfair)", fontSize: "2.5rem" }}>
              Curated For You
            </h2>
            <p style={{ color: "#666", marginTop: "10px" }}>
              Handpicked favorites from our Sethu Naachi nursery
            </p>
          </div>

          {plants.length === 0 ? (
            <div style={{ textAlign: "center", padding: "50px" }}>
              <p>No products found.</p>
            </div>
          ) : (
            <div className='product-grid'>
              {plants.map((plant, index) => (
                <div
                  key={plant.id}
                  className='product-card'
                  data-aos='fade-up'
                  data-aos-delay={Math.min(index * 30, 300)}
                >
                  <div className='card-img-wrapper'>
                    <img
                      src={plant.image_url}
                      alt={plant.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute" }}
                    />

                    <div className='card-actions'>
                      <button 
                        className={`action-btn ${wishlistIds.includes(plant.id) ? 'text-red-500 bg-red-50' : ''}`}
                        title='Add to Wishlist'
                        onClick={() => toggleWishlist(plant)}
                      >
                        <FaHeart />
                      </button>

                      <button
                        className='action-btn cart-btn'
                        title='Add to Cart'
                        onClick={() => handleAddToCart(plant)}
                      >
                        <FaPlus />
                      </button>

                      <Link
                        to={`/product/${plant.id}?table=products`}
                        className='action-btn'
                        title='View Details'
                      >
                        <FaEye />
                      </Link>

                      <ShareButton 
                        productName={plant.name} 
                        productId={plant.id} 
                        table="products"
                        productPrice={plant.price}
                      />
                    </div>
                  </div>

                  <div className='card-details'>
                    <div>
                      <div className='plant-category'>{plant.category}</div>
                      <h3 style={{ fontFamily: "var(--font-playfair)", fontSize: "1.1rem", fontWeight: 600 }}>
                        {plant.name}
                      </h3>
                    </div>
                    <div className='price-tag'>₹{plant.price}</div>
                  </div>
                </div>
              ))}

              {/* Static New Item */}
              <div className='product-card' data-aos='fade-up'>
                <div className='card-img-wrapper'>
                  <img
                    src='https://images.unsplash.com/photo-1614594975525-e45190c55d0b?q=80&w=1964&auto=format&fit=crop'
                    alt='Aloe Vera'
                    style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute" }}
                  />
                  <span style={{ position: "absolute", top: "15px", left: "15px", background: "white", padding: "4px 10px", borderRadius: "20px", fontSize: "0.7rem", fontWeight: 700, zIndex: 2 }}>
                    NEW
                  </span>
                  <div className='card-actions'>
                    <button className='action-btn'><FaHeart /></button>
                    <button
                      className='action-btn cart-btn'
                      onClick={() =>
                        handleAddToCart({
                          id: 0,
                          name: "Royal Aloe Vera",
                          price: 350,
                          image_url: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?q=80&w=1964&auto=format&fit=crop",
                          category: "Succulent",
                        })
                      }
                    >
                      <FaPlus />
                    </button>
                    <button className='action-btn'><FaEye /></button>
                    <ShareButton productName="Royal Aloe Vera" productId={0} table="products" productPrice={350} />
                  </div>
                </div>
                <div className='card-details'>
                  <div>
                    <div className='plant-category'>Succulent</div>
                    <h3 style={{ fontFamily: "var(--font-playfair)", fontSize: "1.1rem", fontWeight: 600 }}>
                      Royal Aloe Vera
                    </h3>
                  </div>
                  <div className='price-tag'>₹350</div>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="container">
          <BannerDisplay banners={banners} position="bottom" />
        </div>
        
        <LocationMap />
        
        <BannerDisplay banners={banners} position="floating" />
      </main>
  );
}
