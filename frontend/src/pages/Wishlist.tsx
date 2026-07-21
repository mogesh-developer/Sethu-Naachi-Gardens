import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import AOS from "aos";
import "aos/dist/aos.css";
import { toast } from 'react-hot-toast';

import {
  FaTrashCan,
  FaLeaf,
  FaCartShopping,
  FaHeart,
  FaEye
} from "react-icons/fa6";

interface WishlistItem {
  id: number;
  product_name: string;
  product_price: number;
  image_url: string;
  category: string;
  product_id: number;
  source_table: string;
}

export default function WishlistPage() {
  const navigate = useNavigate();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AOS.init({ duration: 800, offset: 50, once: true });
    fetchWishlistItems();
  }, []);

  const fetchWishlistItems = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        navigate('/login');
        return;
      }

      const { data, error } = await supabase
        .from("wishlist")
        .select("*")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (data) {
        setWishlistItems(data);
      }
    } catch (err) {
      console.error("Error fetching wishlist:", err);
      toast.error("Failed to load wishlist");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id: number) => {
    try {
      const { error } = await supabase.from("wishlist").delete().eq("id", id);
      if (error) throw error;
      toast.success("Removed from wishlist");
      fetchWishlistItems();
    } catch (err) {
      console.error("Error removing item:", err);
      toast.error("Failed to remove item");
    }
  };

  const handleAddToCart = async (item: WishlistItem) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/login");
        return;
      }

      const { error } = await supabase
        .from("cart")
        .insert([
          {
            user_id: session.user.id,
            plant_name: item.product_name,
            price: item.product_price,
            quantity: 1,
            subtotal: item.product_price,
            image_url: item.image_url,
          },
        ]);

      if (error) throw error;

      toast.success(`${item.product_name} added to cart!`);
    } catch (error: any) {
      console.error("Error adding to cart:", error);
      toast.error("Failed to add to cart");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 pt-28 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8" data-aos="fade-down">
          <FaHeart className="text-3xl text-red-500" />
          <h1 className="text-3xl font-bold text-gray-900 font-playfair">My Wishlist</h1>
        </div>

        {wishlistItems.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm" data-aos="fade-up">
            <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaHeart className="text-4xl text-red-200" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your wishlist is empty</h2>
            <p className="text-gray-500 mb-8">Save items you love to buy later.</p>
            <Link
              to="/categories"
              className="inline-flex items-center gap-2 bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
            >
              <FaLeaf /> Browse Plants
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {wishlistItems.map((item, index) => (
              <div
                key={item.id}
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group"
                data-aos="fade-up"
                data-aos-delay={index * 50}
              >
                <div className="relative h-64 overflow-hidden bg-gray-100">
                  <img
                    src={item.image_url || '/placeholder-plant.jpg'}
                    alt={item.product_name}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                  />
                  <button
                    onClick={() => handleRemove(item.id)}
                    className="absolute top-3 right-3 p-2 bg-white/90 rounded-full text-red-500 hover:bg-red-50 transition-colors shadow-sm"
                    title="Remove from Wishlist"
                  >
                    <FaTrashCan />
                  </button>
                </div>

                <div className="p-4">
                  <div className="mb-2">
                    <span className="text-xs font-semibold tracking-wide text-green-800 uppercase bg-green-50 px-2 py-1 rounded-full">
                      {item.category}
                    </span>
                  </div>
                  <h3 className="font-medium text-gray-900 mb-1 truncate" title={item.product_name}>
                    {item.product_name}
                  </h3>
                  <p className="text-green-600 font-bold mb-4">₹{item.product_price}</p>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAddToCart(item)}
                      className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <FaCartShopping /> Add to Cart
                    </button>
                    <Link
                      to={`/product/${item.product_id}?table=${item.source_table || 'products'}`}
                      className="p-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
                      title="View Details"
                    >
                      <FaEye />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
