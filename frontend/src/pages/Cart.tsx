import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import AOS from "aos";
import "aos/dist/aos.css";
import AuthWrapper from "@/components/AuthWrapper";
import { toast } from 'react-hot-toast';

import {
  FaTrashCan,
  FaLeaf,
  FaLock,
  FaSeedling,
  FaXmark,
  FaBasketShopping,
  FaTruck,
} from "react-icons/fa6";

interface CartItem {
  id: number;
  plant_name: string;
  price: number;
  quantity: number;
  subtotal: number;
  image_url?: string;
}

export default function CartPage() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  
  // Delivery Logic State
  const [pincode, setPincode] = useState("");
  const [isDeliverable, setIsDeliverable] = useState<boolean | null>(null);
  const [deliveryDays, setDeliveryDays] = useState("");
  
  const ALLOWED_PINCODES = ["630566", "630211", "625106", "625102"];

  const checkDelivery = () => {
    if (!pincode) {
      toast.error("Please enter a valid pincode");
      return;
    }
    
    if (ALLOWED_PINCODES.includes(pincode)) {
      setIsDeliverable(true);
      if (pincode === "630566" || pincode === "630211") {
        setDeliveryDays("1-2 Days");
      } else {
        setDeliveryDays("2-3 Days");
      }
      toast.success("Great! Delivery is available in your area.");
    } else {
      setIsDeliverable(false);
      setDeliveryDays("");
      toast.error("We currently do not service this area. Please try another location.");
    }
  };

  const shippingFee = total < 500 ? 49 : 0;
  const finalTotal = total + shippingFee;

  useEffect(() => {
    AOS.init({ duration: 800, offset: 50, once: true });
    fetchCartItems();
  }, []);

  const fetchCartItems = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        navigate('/login');
        return;
      }

      const { data, error } = await supabase
        .from("cart")
        .select("*")
        .eq("user_id", session.user.id)
        .order("id", { ascending: false });

      if (error) throw error;

      if (data) {
        setCartItems(data);
        const totalAmount = data.reduce((sum, item) => sum + item.subtotal, 0);
        setTotal(totalAmount);
      }
    } catch (err) {
      console.error("Error fetching cart:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id: number) => {
    try {
      const { error } = await supabase.from("cart").delete().eq("id", id);
      if (error) throw error;
      fetchCartItems();
    } catch (err) {
      console.error("Error removing item:", err);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          height: "80vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: "20px",
          padding: "0 15px",
        }}
      >
        <div className='loader-content'></div>
        <p style={{ color: "#666", fontSize: "0.95rem", textAlign: "center" }}>
          Loading your garden...
        </p>
      </div>
    );
  }

  return (
    <AuthWrapper>
      <main className='cart-page-container pt-28 pb-20'>
      <div className='page-header' data-aos='fade-down'>
        <h1>Your Shopping Basket</h1>
        <p>
          Review the <strong>green companions</strong> you've selected.
        </p>
        <p style={{ fontSize: "0.9rem", marginTop: "5px", color: "#888" }}>
          {cartItems.length} {cartItems.length === 1 ? "item" : "items"} in your
          cart
        </p>
      </div>

      {cartItems.length === 0 ? (
        <div className='empty-state' data-aos='zoom-in'>
          <FaBasketShopping
            style={{ fontSize: "4rem", color: "#eee", marginBottom: "20px" }}
          />
          <h2
            style={{
              fontFamily: "var(--font-playfair)",
              fontSize: "1.8rem",
              color: "var(--forest-dark)",
            }}
          >
            Your basket is empty
          </h2>
          <p style={{ color: "#666", marginTop: "10px", marginBottom: "20px" }}>
            Start adding some beautiful plants to your cart and watch your
            garden grow!
          </p>
          <Link to='/categories' className='btn-shopping'>
            <FaLeaf style={{ marginRight: "8px" }} /> Start Shopping
          </Link>
        </div>
      ) : (
        <div className='cart-layout'>
          {/* Left Column: Items */}
          <div className='cart-items-section' data-aos='fade-up'>
            <div className='cart-items-container'>
              {/* --- DESKTOP VIEW: Table --- */}
              <div className='table-wrapper'>
                <table className='cart-table'>
                  <thead>
                    <tr>
                      <th style={{ width: "45%" }}>Plant Name</th>
                      <th>Price</th>
                      <th>Qty</th>
                      <th>Subtotal</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cartItems.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className='item-info-group'>
                            <div className='item-icon-box' style={{ overflow: 'hidden', padding: 0 }}>
                              {item.image_url ? (
                                <img 
                                  src={item.image_url} 
                                  alt={item.plant_name}
                                  className="object-cover w-full h-full"
                                />
                              ) : (
                                <FaLeaf />
                              )}
                            </div>
                            <div>
                              <span className='plant-name-display'>
                                {item.plant_name}
                              </span>
                              <span className='plant-category-label'>
                                Live Plant
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className='price-text'>₹{item.price}</td>
                        <td>
                          <span
                            style={{
                              background: "#eee",
                              padding: "6px 14px",
                              borderRadius: "20px",
                              fontWeight: 700,
                            }}
                          >
                            {item.quantity}
                          </span>
                        </td>
                        <td className='subtotal-text'>₹{item.subtotal}</td>
                        <td>
                          <button
                            onClick={() => handleRemove(item.id)}
                            className='btn-remove-icon'
                            title='Remove'
                          >
                            <FaXmark />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* --- MOBILE VIEW: Cards --- */}
              <div className='mobile-cart-list'>
                {cartItems.map((item) => (
                  <div className='mobile-item-card' key={item.id}>
                    <div className='m-card-top'>
                      <div className='item-icon-box' style={{ overflow: 'hidden', padding: 0 }}>
                        {item.image_url ? (
                          <img 
                            src={item.image_url} 
                            alt={item.plant_name}
                            className="object-cover w-full h-full"
                          />
                        ) : (
                          <FaSeedling />
                        )}
                      </div>
                      <div>
                        <span className='m-plant-name'>{item.plant_name}</span>
                        <span className='m-qty'>Quantity: {item.quantity}</span>
                      </div>
                    </div>

                    <div className='m-card-bottom'>
                      <span className='m-price'>₹{item.subtotal}</span>
                      <button
                        onClick={() => handleRemove(item.id)}
                        className='btn-remove-mobile'
                      >
                        <FaTrashCan /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Summary */}
          <div
            className='cart-summary-section'
            data-aos='fade-up'
            data-aos-delay='100'
          >
            <div className='cart-summary-card'>
              <h3 className='summary-title'>Order Summary</h3>

              {/* Free Delivery Progress */}
              <div className="mb-6">
                {total >= 500 ? (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3 animate-bounce-slight">
                    <div className="bg-green-100 p-2 rounded-full text-green-600">
                      <FaTruck className="text-xl" />
                    </div>
                    <div>
                      <p className="text-green-800 font-bold text-sm">Free Delivery Unlocked! 🎉</p>
                      <p className="text-green-600 text-xs">Your order qualifies for free shipping.</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                    <div className="flex justify-between text-xs font-medium mb-2">
                      <span className="text-gray-600">Add <span className="text-blue-600 font-bold">₹{500 - total}</span> for Free Delivery</span>
                      <span className="text-gray-400">{Math.round((total / 500) * 100)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-blue-500 h-full rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${(total / 500) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              {/* Delivery Checker */}
              <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <label className="block text-sm font-medium text-gray-700 mb-2">Check Delivery Availability</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Enter Pincode"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-green-500 text-sm"
                  />
                  <button 
                    onClick={checkDelivery}
                    className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    Check
                  </button>
                </div>
                
                {isDeliverable === true && (
                  <div className="mt-3 text-sm">
                    <p className="text-green-600 font-medium flex items-center gap-1">
                      <FaLeaf className="text-xs" /> Delivery Available
                    </p>
                    <p className="text-gray-500 text-xs mt-1">
                      Est. Delivery: <span className="font-semibold text-gray-700">{deliveryDays}</span>
                    </p>
                    <p className="text-gray-400 text-[10px] mt-1">Shipping from Sivagangai</p>
                  </div>
                )}

                {isDeliverable === false && (
                  <p className="mt-3 text-sm text-red-500 font-medium">
                    Sorry, we don't deliver to this location yet.
                  </p>
                )}
              </div>

              <div className='summary-row'>
                <span>Subtotal</span>
                <span>₹{total}</span>
              </div>

              <div className='summary-row'>
                <span>Shipping</span>
                {shippingFee === 0 ? (
                  <span className="text-green-600 font-bold">Free</span>
                ) : (
                  <span>₹{shippingFee}</span>
                )}
              </div>
              
              {shippingFee > 0 && (
                <p className="text-xs text-gray-500 mt-1 text-right">
                  Add items worth ₹{500 - total} more for free delivery
                </p>
              )}

              <div className='total-divider'></div>

              <div className='total-final'>
                <span>Total</span>
                <span>₹{finalTotal}</span>
              </div>

              <button
                className='checkout-btn'
                onClick={() => navigate("/checkout")}
              >
                Secure Checkout <FaLock />
              </button>

              <div style={{ textAlign: "center", marginTop: "20px" }}>
                <Link
                  to='/categories'
                  style={{
                    color: "#888",
                    textDecoration: "underline",
                    fontSize: "0.9rem",
                  }}
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
    </AuthWrapper>
  );
}
