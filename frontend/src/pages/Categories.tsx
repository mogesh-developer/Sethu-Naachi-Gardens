import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";
import { FaHeart, FaPlus, FaEye, FaSpinner, FaLeaf, FaCartShopping, FaStar } from "react-icons/fa6";
import { supabase } from "@/lib/supabase";
import ShareButton from "@/components/ShareButton";
import { toast } from "react-hot-toast";

interface Plant {
  id: number;
  name: string;
  price: number;
  image_url: string;
  category: string;
}

interface CategoryConfig {
  id: string;
  title: string;
  sourceTable: string;
  gradient: string;
  icon: string;
}

const CATEGORIES: CategoryConfig[] = [
  {
    id: "flower-plants",
    title: "Flowering",
    sourceTable: "flowers",
    gradient: "linear-gradient(135deg, #f8a5c2, #f78fb3)",
    icon: "🌸"
  },
  {
    id: "herbal",
    title: "Herbal",
    sourceTable: "herbal",
    gradient: "linear-gradient(135deg, #78e08f, #38ae67)",
    icon: "🌿"
  },
  {
    id: "indoor",
    title: "Indoor",
    sourceTable: "indoor_plants",
    gradient: "linear-gradient(135deg, #60a5fa, #3b82f6)",
    icon: "🏡"
  },
  {
    id: "outdoor",
    title: "Outdoor Trees",
    sourceTable: "outdoor_trees",
    gradient: "linear-gradient(135deg, #34d399, #059669)",
    icon: "🌳"
  },
  {
    id: "decor",
    title: "Decorative",
    sourceTable: "decorative_plants",
    gradient: "linear-gradient(135deg, #d4a373, #b7856a)",
    icon: "✨"
  },
  {
    id: "succulents",
    title: "Succulents",
    sourceTable: "cacti_succulents",
    gradient: "linear-gradient(135deg, #f472b6, #db2777)",
    icon: "🌵"
  }
];

const MOCK_DATA: Record<string, Plant[]> = {
  "flowers": [
    { id: 101, name: "Morning Glory", price: 75, image_url: "https://images.unsplash.com/photo-1558293842-c0fd3db86157?q=80&w=1958&auto=format&fit=crop", category: "Flowering" },
    { id: 102, name: "Glorybower", price: 89, image_url: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?q=80&w=2070&auto=format&fit=crop", category: "Flowering" }
  ],
  "herbal": [
    { id: 201, name: "Crape Jasmine", price: 49, image_url: "https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?q=80&w=2070&auto=format&fit=crop", category: "Herbal" },
    { id: 202, name: "Tulsi (Holy Basil)", price: 55, image_url: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?q=80&w=2070&auto=format&fit=crop", category: "Herbal" }
  ],
  "indoor_plants": [
    { id: 301, name: "Snake Plant", price: 299, image_url: "https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?q=80&w=1964&auto=format&fit=crop", category: "Indoor" },
    { id: 302, name: "Aloe Vera", price: 150, image_url: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?q=80&w=1964&auto=format&fit=crop", category: "Indoor" }
  ],
  "outdoor_trees": [
    { id: 401, name: "Neem Tree", price: 120, image_url: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?q=80&w=2070&auto=format&fit=crop", category: "Outdoor Trees" },
    { id: 402, name: "Coconut Palm", price: 350, image_url: "https://images.unsplash.com/photo-1528183429752-a97d0bf99b5a?q=80&w=2070&auto=format&fit=crop", category: "Outdoor Trees" }
  ],
  "decorative_plants": [
    { id: 501, name: "Money Plant", price: 99, image_url: "https://images.unsplash.com/photo-1545241047-6083a3684587?q=80&w=1974&auto=format&fit=crop", category: "Decorative" }
  ],
  "cacti_succulents": [
    { id: 601, name: "Zebra Cactus", price: 180, image_url: "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?q=80&w=1948&auto=format&fit=crop", category: "Succulents" }
  ]
};

export default function CategoriesPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>("flower-plants");
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);

  const activeConfig = CATEGORIES.find(c => c.id === activeTab) || CATEGORIES[0];

  useEffect(() => {
    AOS.init({ duration: 600, once: true });
    fetchWishlist();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [activeTab]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from(activeConfig.sourceTable)
        .select("*")
        .order("name");

      if (error) throw error;
      setPlants(data || []);
    } catch (err) {
      console.warn("Error fetching plants from Supabase, loading mock fallback:", err);
      const mock = MOCK_DATA[activeConfig.sourceTable] || [];
      setPlants(mock);
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlist = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const { data } = await supabase
        .from("wishlist")
        .select("product_id")
        .eq("user_id", session.user.id);
      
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
          .eq("product_id", plant.id);

        if (error) throw error;
        setWishlistIds(prev => prev.filter(id => id !== plant.id));
        toast.success("Removed from wishlist");
      } else {
        const { error } = await supabase
          .from("wishlist")
          .insert({
            user_id: session.user.id,
            product_id: plant.id,
            product_name: plant.name,
            product_price: plant.price,
            image_url: plant.image_url,
            category: activeConfig.title,
            source_table: activeConfig.sourceTable
          });

        if (error) throw error;
        setWishlistIds(prev => [...prev, plant.id]);
        toast.success("Added to wishlist");
      }
    } catch (error: any) {
      console.error("Wishlist error:", error);
      toast.error("Failed to update wishlist");
    }
  };

  const handleAddToCart = async (plant: Plant) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error("Please login to add items to cart");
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
            image_url: plant.image_url
          }
        ]);

      if (error) throw error;
      toast.success(`${plant.name} added to cart!`);
    } catch (error: any) {
      console.error("Cart error:", error);
      toast.error("Failed to add to cart");
    }
  };

  return (
    <main className="min-h-screen bg-[#fbf9f4] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="text-center mb-10" data-aos="fade-down">
          <div className="flex justify-center mb-4">
            <span className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-700 text-2xl">
              <FaLeaf />
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold font-playfair text-gray-900 mb-4">Our Plant Collections</h1>
          <p className="text-gray-500 text-sm max-w-2xl mx-auto">
            Switch between collections instantly to discover Flowering, Indoor, Outdoor, and Herbal plants for your home.
          </p>
        </div>

        {/* Tab Selector Bar */}
        <div className="flex justify-start md:justify-center overflow-x-auto gap-3 pb-6 mb-8 scrollbar-none" data-aos="fade-up">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className={`flex items-center gap-2 px-5 py-3 rounded-full font-bold text-sm transition-all whitespace-nowrap shrink-0 ${
                activeTab === cat.id
                  ? "bg-green-800 text-white shadow-lg shadow-green-900/10 scale-105"
                  : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-100"
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.title}</span>
            </button>
          ))}
        </div>

        {/* Loader */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <FaSpinner className="animate-spin text-4xl text-green-800 mb-4" />
            <p className="text-gray-500 text-sm">Curating your collection...</p>
          </div>
        ) : (
          /* Products Grid */
          <div className="product-grid" data-aos="fade-up">
            {plants.map((plant, index) => (
              <div
                key={plant.id}
                className="group bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all duration-500 overflow-hidden border border-gray-100 flex flex-col relative"
                data-aos="fade-up"
                data-aos-delay={Math.min(index * 40, 200)}
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-gray-50">
                  <img
                    src={plant.image_url || "/placeholder-plant.jpg"}
                    alt={plant.name}
                    className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-110"
                  />
                  
                  {/* Action Overlay */}
                  <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <button
                      onClick={() => toggleWishlist(plant)}
                      className={`w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-md transition-colors ${
                        wishlistIds.includes(plant.id) ? "text-red-500" : "text-gray-600 hover:text-red-500"
                      }`}
                    >
                      <FaHeart className="text-sm" />
                    </button>
                    <button
                      onClick={() => handleAddToCart(plant)}
                      className="w-9 h-9 rounded-full bg-green-800 text-white flex items-center justify-center shadow-md hover:bg-green-900 transition-colors"
                    >
                      <FaPlus className="text-sm" />
                    </button>
                    <Link
                      to={`/product/${plant.id}?table=${activeConfig.sourceTable}`}
                      className="w-9 h-9 rounded-full bg-white text-gray-600 flex items-center justify-center shadow-md hover:text-green-800 transition-colors"
                    >
                      <FaEye className="text-sm" />
                    </Link>
                    <ShareButton
                      productName={plant.name}
                      productId={plant.id}
                      table={activeConfig.sourceTable}
                      productPrice={plant.price}
                    />
                  </div>
                </div>

                <div className="p-5 flex flex-col flex-grow">
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-green-700 bg-green-50 px-2.5 py-1 rounded-md">
                      {activeConfig.title}
                    </span>
                    <div className="flex items-center gap-1 text-yellow-400 text-xs">
                      <FaStar />
                      <span className="text-gray-400 font-medium">(4.8)</span>
                    </div>
                  </div>

                  <h3 className="font-playfair font-bold text-base text-gray-900 mb-2 line-clamp-2 min-h-[2.5rem] group-hover:text-green-800 transition-colors">
                    {plant.name}
                  </h3>

                  <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                    <span className="text-lg font-bold text-gray-900">₹{plant.price}</span>
                  </div>
                </div>
              </div>
            ))}

            {plants.length === 0 && (
              <div className="col-span-full text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                <p className="text-gray-400 text-sm">This collection is currently empty. Check back soon!</p>
              </div>
            )}
          </div>
        )}

      </div>
    </main>
  );
}
