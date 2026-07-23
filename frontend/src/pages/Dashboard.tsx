import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { 
  FaGaugeHigh, FaArrowRight, FaIdCard, FaChartPie, 
  FaBasketShopping, FaBoxArchive, FaArrowRightFromBracket, FaGear 
} from 'react-icons/fa6';
import { supabase } from '@/lib/supabase';
import AuthWrapper from '@/components/AuthWrapper';

interface User {
  id: string;
  email: string;
  full_name?: string;
  is_admin: boolean;
}

interface Order {
  id: string;
  date: string;
  total: number;
  status: 'Delivered' | 'Pending' | 'Shipped' | 'Cancelled';
}

interface CartItem {
  plant_name: string;
  price: number;
  quantity: number;
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    AOS.init({ duration: 800, offset: 50, once: true });
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        navigate('/login');
        return;
      }

      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('id', session.user.id)
        .single();

      const adminEmail = import.meta.env.VITE_ADMIN_EMAIL || '';
      const isSystemAdmin = adminEmail && session.user.email?.toLowerCase() === adminEmail.toLowerCase();

      if (userData) {
        setUser({
          ...userData,
          is_admin: userData.is_admin || isSystemAdmin
        });
      } else {
        setUser({
          id: session.user.id,
          email: session.user.email || '',
          full_name: session.user.user_metadata?.full_name || '',
          is_admin: isSystemAdmin
        });
      }

      const { data: cartData } = await supabase
        .from('cart')
        .select('*')
        .eq('user_id', session.user.id);
      
      if (cartData) {
        setCartItems(cartData);
      }

      const { data: ordersData } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', session.user.id);
      
      if (ordersData) {
        setOrders(ordersData.map((order: any) => ({
          id: order.id,
          date: order.created_at ? new Date(order.created_at).toISOString().split('T')[0] : order.date || '',
          total: order.total_amount || order.total || 0,
          status: order.status || 'Pending'
        })));
      }
    } catch (error) {
      console.error('Error:', error);
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <main className="container" style={{ paddingTop: '160px', textAlign: 'center' }}>
        <p>Loading...</p>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <AuthWrapper>
      <main className="container pt-28 pb-20">
      
      {/* Welcome Section */}
      <div className="welcome-section" data-aos="fade-down">
        <h1 className="text-4xl font-bold font-playfair mb-2">Hello, {user.full_name || user.email.split('@')[0]}</h1>
        <p style={{ color: '#555', fontSize: '1.15rem' }}>Welcome back to your organic garden dashboard.</p>
        <button onClick={handleLogout} className="logout-link text-red-600 hover:text-red-700 font-semibold inline-flex items-center gap-1 mt-2" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          Sign Out <FaArrowRightFromBracket />
        </button>
      </div>

      <div className="dash-grid mt-10">

        {/* Admin Card */}
        {user.is_admin && (
          <div className="dash-card admin-card full-width bg-green-50 border border-green-200 p-8 rounded-3xl mb-8" data-aos="fade-up">
            <div className="card-header flex items-center gap-3 text-green-800 font-bold mb-4">
              <FaGaugeHigh className="text-2xl" />
              <h3 className="text-xl">Admin Control Center</h3>
            </div>
            <p style={{ marginBottom: '20px', opacity: 0.9 }}>
              You have administrator privileges. Manage inventory, view all orders, and update site settings.
            </p>
            <Link to="/admin" className="px-6 py-3 bg-green-850 text-white font-bold rounded-xl inline-flex items-center gap-2">
              Go to Admin Dashboard <FaArrowRight />
            </Link>
          </div>
        )}

        {/* Profile Card */}
        <div className="dash-card bg-white p-6 rounded-3xl border border-gray-100 shadow-sm" data-aos="fade-up" data-aos-delay="100">
          <div className="card-header flex items-center gap-2 font-bold mb-4 text-green-800">
            <FaIdCard />
            <h3>My Profile</h3>
          </div>
          <div className="info-row mb-2"><strong>Name:</strong> {user.full_name || 'Not set'}</div>
          <div className="info-row mb-2"><strong>Email:</strong> {user.email}</div>
          <div className="info-row mb-6">
            <strong>Type:</strong> 
            <span className="badge py-1 px-3 rounded-full text-white text-xs" style={{ backgroundColor: user.is_admin ? 'var(--clay)' : 'var(--forest-light)', marginLeft: '10px' }}>
              {user.is_admin ? 'Admin' : 'Customer'}
            </span>
          </div>
          <Link to="/dashboard" className="w-full text-center py-2 bg-gray-100 text-gray-700 font-semibold rounded-lg block">
            Edit Details
          </Link>
        </div>

        {/* Settings Card */}
        <div className="dash-card bg-white p-6 rounded-3xl border border-gray-100 shadow-sm" data-aos="fade-up" data-aos-delay="150">
          <div className="card-header flex items-center gap-2 font-bold mb-4 text-green-800">
            <FaGear />
            <h3>Settings</h3>
          </div>
          <p style={{ marginBottom: '20px', color: '#666' }} className="text-sm">
            Manage your password, shipping address, and account preferences.
          </p>
          <Link to="/dashboard" className="w-full text-center py-2 bg-gray-100 text-gray-700 font-semibold rounded-lg block">
            Manage Settings
          </Link>
        </div>

        {/* Overview Card */}
        <div className="dash-card bg-white p-6 rounded-3xl border border-gray-100 shadow-sm" data-aos="fade-up" data-aos-delay="200">
          <div className="card-header flex items-center gap-2 font-bold mb-4 text-green-800">
            <FaChartPie />
            <h3>Overview</h3>
          </div>
          <div className="stat-grid flex gap-4 mb-6">
            <div className="stat-box flex-1 bg-gray-50 p-4 rounded-2xl text-center">
              <span className="stat-number block text-2xl font-bold text-gray-800">{cartItems.length}</span>
              <span className="stat-label text-xs text-gray-500">In Cart</span>
            </div>
            <div className="stat-box flex-1 bg-gray-50 p-4 rounded-2xl text-center">
              <span className="stat-number block text-2xl font-bold text-gray-800">{orders.length}</span>
              <span className="stat-label text-xs text-gray-500">Orders</span>
            </div>
          </div>
          <Link to="/categories" className="w-full text-center py-2 bg-green-800 text-white font-semibold rounded-lg block">
            Browse Plants
          </Link>
        </div>

        {/* Active Cart Card */}
        {cartItems.length > 0 && (
          <div className="dash-card bg-white p-6 rounded-3xl border border-gray-100 shadow-sm mt-8" data-aos="fade-up" data-aos-delay="300">
            <div className="card-header flex items-center gap-2 font-bold mb-4 text-green-800">
              <FaBasketShopping />
              <h3>Active Cart</h3>
            </div>
            <div className="table-responsive">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="pb-2">Item</th>
                    <th className="pb-2">Qty</th>
                    <th className="pb-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {cartItems.map((item, idx) => (
                    <tr key={idx} className="border-b border-gray-50">
                      <td style={{ fontWeight: 600, color: 'var(--forest-dark)' }} className="py-2">{item.plant_name}</td>
                      <td className="py-2">x{item.quantity}</td>
                      <td className="py-2">₹{item.price * item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Link to="/cart" className="px-6 py-3 bg-green-800 text-white font-bold rounded-xl inline-block mt-4">
              Checkout Now
            </Link>
          </div>
        )}

        {/* Recent Orders Card */}
        <div className="dash-card full-width bg-white p-6 rounded-3xl border border-gray-100 shadow-sm mt-8" data-aos="fade-up" data-aos-delay="400">
          <div className="card-header flex items-center gap-2 font-bold mb-4 text-green-800">
            <FaBoxArchive />
            <h3>Recent Orders</h3>
          </div>
          
          {orders.length > 0 ? (
            <div className="table-responsive">
              <table className="w-full text-left">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.date}</td>
                      <td><strong>₹{order.total}</strong></td>
                      <td>
                        <span className={`badge ${order.status.toLowerCase()}`}>
                          {order.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Link to={`/dashboard`} style={{ color: 'var(--clay)', fontWeight: 700 }}>
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
              <p>You haven't placed any orders yet.</p>
              <Link to="/categories" style={{ color: 'var(--clay)', fontWeight: 600, textDecoration: 'underline' }}>
                Start Shopping
              </Link>
            </div>
          )}
        </div>

      </div>
    </main>
    </AuthWrapper>
  );
}
