import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useNavigate } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { FaLock, FaBagShopping, FaCircleCheck } from 'react-icons/fa6';
import AuthWrapper from '@/components/AuthWrapper';
import { toast } from 'react-hot-toast';
import { notifyAdmin } from '@/lib/notifications';

interface CartItem {
  id: number;
  plant_name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [total, setTotal] = useState(0);
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'cod'
  });

  useEffect(() => {
    AOS.init({ duration: 800, offset: 50, once: true });
    fetchCartItems();
  }, []);

  const fetchCartItems = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate('/login');
        return;
      }

      const { data, error } = await supabase
        .from('cart')
        .select('*')
        .eq('user_id', session.user.id);

      if (error) throw error;

      if (data && data.length > 0) {
        setCartItems(data);
        const totalAmount = data.reduce((sum, item) => sum + item.subtotal, 0);
        setTotal(totalAmount);
      } else {
        navigate('/cart');
      }
    } catch (err) {
      console.error('Error fetching cart:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.fullName || !formData.email || !formData.phone || !formData.address || !formData.city || !formData.state || !formData.pincode) {
      toast.error('Please fill in all required fields');
      return;
    }

    setProcessing(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate('/login');
        return;
      }

      try {
        const { data: orderData, error: orderError } = await supabase
          .from('orders')
          .insert([
            {
              user_id: session.user.id,
              total_amount: total,
              status: 'pending',
              payment_method: formData.paymentMethod,
              shipping_address: {
                fullName: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                address: formData.address,
                city: formData.city,
                state: formData.state,
                pincode: formData.pincode
              },
              items: cartItems.map(item => ({
                plant_name: item.plant_name,
                price: item.price,
                quantity: item.quantity,
                subtotal: item.subtotal
              }))
            }
          ])
          .select()
          .single();

        if (orderError) {
          console.error('Order creation error:', orderError);
          if (!orderError.message.includes('relation "public.orders" does not exist')) {
            throw orderError;
          }
        }

        await notifyAdmin('order', {
          email: session.user.email || formData.email,
          orderData: {
            orderId: orderData?.id?.toString() || Date.now().toString(),
            total: total,
            items: cartItems,
            shipping: formData
          }
        });

        const { error: clearCartError } = await supabase
          .from('cart')
          .delete()
          .eq('user_id', session.user.id);

        if (clearCartError) throw clearCartError;

        const orderId = orderData?.id || Date.now();
        navigate(`/order-success?orderId=${orderId}`);
        
      } catch (innerError: any) {
        console.error('Inner error:', innerError);
        
        if (innerError.message && innerError.message.includes('does not exist')) {
          await supabase
            .from('cart')
            .delete()
            .eq('user_id', session.user.id);
          
          navigate(`/order-success?orderId=${Date.now()}`);
        } else {
          throw innerError;
        }
      }

    } catch (error: any) {
      console.error('Order error:', error);
      toast.error(`Failed to place order: ${error.message || 'Please try again.'}`);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div style={{ height: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '20px' }}>
        <div className="loader-content"></div> 
        <p style={{ color: '#666' }}>Preparing secure checkout...</p>
      </div>
    );
  }

  return (
    <AuthWrapper>
    <main className="checkout-container pt-28 pb-20">
      
      {/* Header */}
      <div className="page-header" data-shadow="fade-down">
        <h1 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '15px' }}>
          <FaLock style={{ color: 'var(--forest-light)', fontSize: '0.8em' }} />
          Secure Checkout
        </h1>
        <p>Complete your order safely to bring nature home.</p>
      </div>

      <div className="checkout-layout">
        
        {/* Left: Shipping Form */}
        <div data-aos="fade-up">
          <form onSubmit={handleSubmitOrder} className="checkout-form-card">
            <h2 className="checkout-section-title">Shipping Information</h2>
            
            <div style={{ display: 'grid', gap: '20px' }}>
              
              {/* Full Name */}
              <div>
                <label className="checkout-label">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className="checkout-input"
                  placeholder="e.g. John Doe"
                  required
                />
              </div>

              {/* Email & Phone */}
              <div className="form-row-2">
                <div>
                  <label className="checkout-label">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="checkout-input"
                    placeholder="john@example.com"
                    required
                  />
                </div>
                <div>
                  <label className="checkout-label">Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="checkout-input"
                    placeholder="+91 98765 43210"
                    required
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="checkout-label">Shipping Address *</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows={3}
                  className="checkout-textarea"
                  placeholder="Street address, apartment, suite, etc."
                  required
                />
              </div>

              {/* City, State, Pin */}
              <div className="form-row-3">
                <div>
                  <label className="checkout-label">City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="checkout-input"
                    required
                  />
                </div>
                <div>
                  <label className="checkout-label">State *</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="checkout-input"
                    required
                  />
                </div>
                <div>
                  <label className="checkout-label">Pincode *</label>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    className="checkout-input"
                    required
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="checkout-label">Payment Method</label>
                <select
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleInputChange}
                  className="checkout-select"
                >
                  <option value="cod">Cash on Delivery (COD)</option>
                  <option value="online">Online Payment (Coming Soon)</option>
                </select>
              </div>

            </div>
          </form>
        </div>

        {/* Right: Order Summary */}
        <div data-aos="fade-up" data-aos-delay="100">
          <div className="checkout-summary-card">
            <h2 className="checkout-section-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FaBagShopping style={{ fontSize: '0.9em' }} /> Order Summary
            </h2>

            <div style={{ marginBottom: '20px' }}>
              {cartItems.map(item => (
                <div key={item.id} className="order-item-row">
                  <span className="order-item-name">{item.plant_name} <span style={{fontSize:'0.8em'}}>x{item.quantity}</span></span>
                  <span className="order-item-price">₹{item.subtotal}</span>
                </div>
              ))}
            </div>

            <div className="total-divider"></div>

            <div className="summary-row">
              <span>Subtotal</span>
              <span style={{ fontWeight: 600 }}>₹{total}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span style={{ color: '#2e7d32', fontWeight: 700 }}>Free</span>
            </div>

            <div className="total-divider"></div>

            <div className="total-final">
              <span>Total to Pay</span>
              <span style={{ color: 'var(--forest-dark)' }}>₹{total}</span>
            </div>

            <button 
              type="submit" 
              onClick={handleSubmitOrder}
              disabled={processing}
              className="btn-place-order"
            >
              {processing ? 'Processing...' : <>Place Order <FaCircleCheck /></>}
            </button>

            <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.85rem', color: '#888', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
              <FaLock style={{ fontSize: '0.8rem' }} /> SSL Secured Checkout
            </div>
          </div>
        </div>

      </div>
    </main>
    </AuthWrapper>
  );
}
