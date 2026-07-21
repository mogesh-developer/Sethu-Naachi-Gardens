import { useEffect, useState } from "react";
import { useParams, Link, useNavigate, useSearchParams } from "react-router-dom";
import { 
  FaHeart, 
  FaPlus, 
  FaMinus, 
  FaCartShopping, 
  FaTruck,
  FaShieldHalved,
  FaLeaf,
  FaChevronDown,
  FaStar,
  FaEye,
  FaArrowRight
} from "react-icons/fa6";
import { supabase } from "@/lib/supabase";
import ShareButton from "@/components/ShareButton";
import { toast } from 'react-hot-toast';

interface Product {
  id: number;
  name: string;
  price: number;
  image_url: string;
  category: string;
  description?: string;
  stock?: number;
}

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const table = searchParams.get('table') || 'products';
  
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'care' | 'shipping'>('description');

  useEffect(() => {
    if (id) {
      fetchProductDetails(id);
      checkWishlistStatus(id);
    }
  }, [id, table]);

  const checkWishlistStatus = async (productId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data } = await supabase
        .from("wishlist")
        .select("id")
        .eq("user_id", session.user.id)
        .eq("product_id", productId)
        .eq("source_table", table)
        .single();

      setIsInWishlist(!!data);
    } catch (error) {
      // Ignore
    }
  };

  const toggleWishlist = async () => {
    if (!product) return;

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error("Please login to use wishlist");
      navigate("/login");
      return;
    }

    try {
      if (isInWishlist) {
        const { error } = await supabase
          .from("wishlist")
          .delete()
          .eq("user_id", session.user.id)
          .eq("product_id", product.id)
          .eq("source_table", table);

        if (error) throw error;
        setIsInWishlist(false);
        toast.success("Removed from wishlist");
      } else {
        const { error } = await supabase
          .from("wishlist")
          .insert([
            {
              user_id: session.user.id,
              product_name: product.name,
              product_price: product.price,
              image_url: product.image_url,
              category: product.category,
              product_id: product.id,
              source_table: table
            }
          ]);

        if (error) throw error;
        setIsInWishlist(true);
        toast.success("Added to wishlist");
      }
    } catch (error: any) {
      console.error("Error toggling wishlist:", error);
      toast.error(`Failed: ${error.message || "Unknown error"}`);
    }
  };

  const fetchProductDetails = async (productId: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .eq("id", productId)
        .single();

      if (error) throw error;

      if (data) {
        const productData = {
          ...data,
          category: data.category || formatCategoryFromTable(table)
        };
        setProduct(productData);
        fetchRelatedProducts(productData.category, data.id);
      }
    } catch (error) {
      console.error("Error fetching product:", error);
      toast.error("Failed to load product details");
    } finally {
      setLoading(false);
    }
  };

  const formatCategoryFromTable = (tableName: string) => {
    switch(tableName) {
      case 'indoor_plants': return 'Indoor';
      case 'flowers': return 'Flowering';
      case 'outdoor_trees': return 'Outdoor';
      case 'decorative_plants': return 'Decor';
      case 'herbal': return 'Herbal';
      default: return 'General';
    }
  };

  const fetchRelatedProducts = async (category: string, currentId: number) => {
    try {
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .neq("id", currentId)
        .limit(4);

      if (data) {
        setRelatedProducts(data.map(p => ({
          ...p,
          category: p.category || category
        })));
      }
    } catch (error) {
      console.error("Error fetching related products:", error);
    }
  };

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => Math.max(1, prev + delta));
  };

  const handleAddToCart = async () => {
    if (!product) return;

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error("Please login to add items to cart");
      navigate("/login");
      return;
    }

    try {
      setAddingToCart(true);
      const { error } = await supabase
        .from("cart")
        .insert([
          {
            user_id: session.user.id,
            plant_name: product.name,
            price: product.price,
            quantity: quantity,
            subtotal: product.price * quantity,
            image_url: product.image_url,
          },
        ]);

      if (error) throw error;

      toast.success(`${quantity} ${product.name}(s) added to cart!`);
    } catch (error: any) {
      console.error("Error adding to cart:", error);
      toast.error("Failed to add to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-green-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-cream">
        <div className="text-6xl">🌿</div>
        <h2 className="text-3xl font-bold text-gray-800 font-playfair">Product not found</h2>
        <Link to="/" className="px-8 py-3 bg-green-700 text-white rounded-full hover:bg-green-800 transition-all">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#fbf9f4] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-sm text-gray-500 animate-fade-in">
          <Link to="/" className="hover:text-green-700 transition-colors">Home</Link>
          <span className="text-gray-300">/</span>
          <Link to="/categories" className="hover:text-green-700 transition-colors">Shop</Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-900 font-medium truncate max-w-[200px]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20">
          {/* Left Column: Image Gallery */}
          <div className="relative">
            <div className="sticky top-32">
              <div className="relative aspect-square rounded-[30px] overflow-hidden bg-white shadow-xl border border-gray-100 group">
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute top-6 right-6 z-10">
                  <button 
                    onClick={toggleWishlist}
                    className={`p-4 rounded-full shadow-lg backdrop-blur-md transition-all duration-300 ${
                      isInWishlist 
                        ? "bg-white/90 text-red-500 scale-110" 
                        : "bg-white/70 text-gray-600 hover:bg-white hover:text-red-500 hover:scale-110"
                    }`}
                  >
                    <FaHeart className="text-xl" />
                  </button>
                </div>
                <div className="absolute bottom-6 right-6 bg-black/30 backdrop-blur-sm text-white px-4 py-2 rounded-full text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  Hover to Zoom
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Details */}
          <div className="flex flex-col pt-4">
            <div className="mb-4">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 text-xs font-bold tracking-widest text-green-800 uppercase bg-green-100/80 rounded-full">
                <FaLeaf className="text-green-600" />
                {product.category}
              </span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 font-playfair leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-4 mb-8">
              <div className="flex items-center gap-1 text-yellow-400 text-sm">
                <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
                <span className="text-gray-400 ml-2 text-xs">(New Arrival)</span>
              </div>
              <div className="h-4 w-px bg-gray-300"></div>
              <span className="text-green-600 font-medium text-sm">In Stock & Ready to Ship</span>
            </div>

            <div className="flex items-end gap-4 mb-8">
              <span className="text-4xl font-bold text-gray-900">₹{product.price}</span>
              <span className="text-lg text-gray-400 line-through mb-1">₹{Math.round(product.price * 1.2)}</span>
              <span className="text-sm font-bold text-green-600 bg-green-50 px-2 py-1 rounded mb-2">20% OFF</span>
            </div>

            <div className="prose prose-stone max-w-none mb-10 text-gray-600 leading-relaxed">
              <p>
                {product.description || 
                  `Transform your space with the ${product.name}. Known for its lush foliage and air-purifying qualities, this plant is the perfect addition to any ${product.category.toLowerCase()} setting. It's easy to maintain and brings a natural calm to your environment.`}
              </p>
            </div>

            {/* Quantity and Cart */}
            <div className="flex flex-col sm:flex-row gap-4 mb-10">
              <div className="flex items-center border-2 border-gray-200 rounded-full p-1 w-fit">
                <button 
                  onClick={() => handleQuantityChange(-1)}
                  className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-600 transition-colors"
                  disabled={quantity <= 1}
                >
                  <FaMinus className="text-xs" />
                </button>
                <span className="w-12 text-center font-bold text-gray-900">{quantity}</span>
                <button 
                  onClick={() => handleQuantityChange(1)}
                  className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-600 transition-colors"
                >
                  <FaPlus className="text-xs" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={addingToCart}
                className="flex-1 bg-green-800 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-green-900 transition-all shadow-lg shadow-green-900/20 flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-95"
              >
                {addingToCart ? (
                  <span className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></span>
                ) : (
                  <>
                    <FaCartShopping /> Add to Cart
                  </>
                )}
              </button>

              <ShareButton 
                productName={product.name} 
                productId={product.id} 
                table={table}
                productPrice={product.price}
              />
            </div>

            {/* Badges */}
            <div className="grid grid-cols-3 gap-4 mb-10 border-t border-b border-gray-100 py-6">
              <div className="flex flex-col items-center text-center gap-2">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <FaTruck />
                </div>
                <span className="text-xs font-semibold text-gray-600">Fast Delivery</span>
              </div>
              <div className="flex flex-col items-center text-center gap-2">
                <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                  <FaLeaf />
                </div>
                <span className="text-xs font-semibold text-gray-600">Fresh Guaranteed</span>
              </div>
              <div className="flex flex-col items-center text-center gap-2">
                <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
                  <FaShieldHalved />
                </div>
                <span className="text-xs font-semibold text-gray-600">Secure Payment</span>
              </div>
            </div>

            {/* Tabs */}
            <div className="space-y-4">
              <div className="border border-gray-200 rounded-2xl overflow-hidden">
                <button 
                  onClick={() => setActiveTab('description')}
                  className="w-full flex items-center justify-between p-4 bg-gray-50 font-semibold text-gray-900"
                >
                  <span>Description</span>
                  <FaChevronDown className={`transition-transform ${activeTab === 'description' ? 'rotate-180' : ''}`} />
                </button>
                {activeTab === 'description' && (
                  <div className="p-4 bg-white text-gray-600 text-sm leading-relaxed">
                    <p>This {product.name} is sourced directly from our nursery in Sivagangai. We ensure each plant is healthy, well-rooted, and ready to thrive in your home. Perfect for both beginners and experienced gardeners.</p>
                  </div>
                )}
              </div>

              <div className="border border-gray-200 rounded-2xl overflow-hidden">
                <button 
                  onClick={() => setActiveTab(activeTab === 'care' ? 'description' : 'care')}
                  className="w-full flex items-center justify-between p-4 bg-gray-50 font-semibold text-gray-900"
                >
                  <span>Care Instructions</span>
                  <FaChevronDown className={`transition-transform ${activeTab === 'care' ? 'rotate-180' : ''}`} />
                </button>
                {activeTab === 'care' && (
                  <div className="p-4 bg-white text-gray-600 text-sm leading-relaxed">
                    <ul className="list-disc list-inside space-y-2">
                      <li>Water: Moderate watering when topsoil is dry.</li>
                      <li>Light: Bright indirect sunlight is best.</li>
                      <li>Soil: Well-draining potting mix.</li>
                      <li>Fertilizer: Once a month during growing season.</li>
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-24 border-t border-gray-200 pt-16">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-3xl font-bold text-gray-900 font-playfair">You May Also Like</h2>
              <Link to="/categories" className="group flex items-center gap-2 text-green-700 font-semibold hover:text-green-800 transition-colors">
                View All <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
              {relatedProducts.map((related) => (
                <div
                  key={related.id}
                  className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-500 overflow-hidden border border-gray-100 flex flex-col relative cursor-pointer"
                >
                  <Link 
                    to={`/product/${related.id}?table=${table}`}
                    className="relative aspect-[4/5] overflow-hidden bg-gray-100 block w-full"
                  >
                    <img
                      src={related.image_url}
                      alt={related.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute" }}
                    />
                  </Link>

                  <Link 
                    to={`/product/${related.id}?table=${table}`}
                    className="p-5 flex flex-col flex-grow w-full hover:bg-green-50 transition-colors duration-300"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-xs font-bold text-green-600 uppercase tracking-wider bg-green-50 px-2 py-1 rounded-md">{related.category}</span>
                      <div className="flex items-center gap-1 text-yellow-400 text-xs">
                        <FaStar />
                        <span className="text-gray-400 font-medium">(4.8)</span>
                      </div>
                    </div>
                    
                    <h3 className="font-playfair font-bold text-lg text-gray-900 mb-2 line-clamp-2 min-h-[3.5rem] group-hover:text-green-700 transition-colors">
                      {related.name}
                    </h3>
                    
                    <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-xs text-gray-400 line-through">₹{Math.round(related.price * 1.2)}</span>
                        <span className="text-xl font-bold text-gray-900">₹{related.price}</span>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
