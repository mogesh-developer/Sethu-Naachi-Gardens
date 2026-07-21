import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useNavigate, Link } from 'react-router-dom';
import { ADMIN_CONFIG } from '@/lib/adminConfig';
import {
  FaGaugeHigh,
  FaBoxArchive,
  FaShop,
  FaUsers,
  FaGear,
  FaChartLine,
  FaBars,
  FaXmark,
  FaArrowRightFromBracket,
  FaListCheck,
  FaBullhorn,
  FaImages,
  FaFeather,
  FaEye
} from 'react-icons/fa6';
import './AdminPanel.css';

interface Stats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  todayRevenue: number;
  pendingOrders: number;
  recentOrders: any[];
  topProducts: any[];
  lowStockProducts: any[];
}

const StatCard = ({ icon: Icon, label, value, trend, colorClass, subtitle }: any) => (
  <div className={`stat-card ${colorClass}`}>
    <div className="stat-content">
      <div className="stat-header">
        <p className="stat-label">{label}</p>
        <div className="stat-icon-wrapper">
          <Icon size={20} />
        </div>
      </div>
      <h3 className="stat-value">{value}</h3>
      {subtitle && <p className="stat-subtitle">{subtitle}</p>}
      {trend && (
        <div className={`stat-trend ${trend > 0 ? 'positive' : 'negative'}`}>
          <span className="trend-icon">{trend > 0 ? '↗' : '↘'}</span>
          <span className="trend-value">{Math.abs(trend)}%</span>
          <span className="trend-period">vs last month</span>
        </div>
      )}
    </div>
    <div className="stat-decoration">
      <div className="decoration-shape"></div>
    </div>
  </div>
);

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  const [stats, setStats] = useState<Stats>({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalUsers: 0,
    todayRevenue: 0,
    pendingOrders: 0,
    recentOrders: [],
    topProducts: [],
    lowStockProducts: [],
  });

  useEffect(() => {
    checkAdminAccess();
  }, []);

  const checkAdminAccess = async () => {
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError || !session) {
        navigate('/login?error=admin_required');
        return;
      }

      const { data: userData } = await supabase
        .from('users')
        .select('is_admin')
        .eq('id', session.user.id)
        .single();

      if (userData?.is_admin || localStorage.getItem('admin-session') === 'active') {
        setIsAdmin(true);
        setUser({ id: session.user.id, email: session.user.email });
        fetchStats();
      } else {
        await supabase.auth.signOut();
        navigate('/login?error=admin_required');
      }
    } catch (error) {
      console.error('Error:', error);
      navigate('/login?error=admin_required');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const { data: orders } = await supabase.from('orders').select('*');

      const productTables = ['products', 'flowers', 'herbal', 'decorative', 'indoor_plants', 'outdoor_trees'];
      let totalProductsCount = 0;
      const lowStock: any[] = [];
      
      await Promise.all(productTables.map(async (table) => {
        const { count } = await supabase.from(table).select('*', { count: 'exact', head: true });
        totalProductsCount += count || 0;

        const { data: lowStockData } = await supabase
          .from(table)
          .select('id, name, image_url, stock')
          .lt('stock', 10)
          .limit(5);
          
        if (lowStockData) {
          lowStockData.forEach((item: any) => {
            lowStock.push({
              ...item,
              category: table,
              stock: item.stock
            });
          });
        }
      }));

      const { data: users } = await supabase.from('users').select('*');

      const today = new Date().toISOString().split('T')[0];
      const { data: todayOrders } = await supabase
        .from('orders')
        .select('*')
        .gte('created_at', today);

      const { data: pendingOrders } = await supabase
        .from('orders')
        .select('*')
        .eq('status', 'pending');

      const { data: recentOrders } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      const totalRevenue = orders?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;
      const todayRevenue = todayOrders?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;

      setStats({
        totalRevenue,
        totalOrders: orders?.length || 0,
        totalProducts: totalProductsCount,
        totalUsers: users?.length || 0,
        todayRevenue,
        pendingOrders: pendingOrders?.length || 0,
        recentOrders: recentOrders || [],
        topProducts: [],
        lowStockProducts: lowStock.slice(0, 5),
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleLogout = async () => {
    try {
      localStorage.removeItem(ADMIN_CONFIG.session.storageKey);
      await supabase.auth.signOut();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="spinner"></div>
        <h3>Loading Admin Panel</h3>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="admin-loading">
        <h3>Access Denied</h3>
        <Link to="/dashboard" className="btn-shopping mt-4">Go to Dashboard</Link>
      </div>
    );
  }

  const menuItems = [
    { icon: FaGaugeHigh, label: 'Dashboard', id: 'dashboard' },
    { icon: FaShop, label: 'Products', id: 'products' },
    { icon: FaListCheck, label: 'Orders', id: 'orders' },
    { icon: FaUsers, label: 'Users', id: 'users' },
    { icon: FaGear, label: 'Settings', id: 'settings' },
  ];

  return (
    <div className={`admin-container pt-20 ${darkMode ? 'dark' : ''}`}>
      <aside className={`admin-sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
        <div className="admin-sidebar-header">
          {sidebarOpen && (
            <span className="admin-sidebar-logo">
              <FaGaugeHigh /> Admin
            </span>
          )}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="admin-sidebar-toggle">
            {sidebarOpen ? <FaXmark /> : <FaBars />}
          </button>
        </div>

        <nav className="admin-sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`admin-nav-item w-full text-left ${activeTab === item.id ? 'active' : ''}`}
            >
              <span className="admin-nav-icon">
                <item.icon />
              </span>
              <span className="admin-nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-info">
            <p className="admin-user-label">Logged in as</p>
            <p className="admin-user-email truncate">{user?.email}</p>
          </div>
          <button onClick={handleLogout} className="admin-btn danger w-full">
            <FaArrowRightFromBracket /> {sidebarOpen && 'Logout'}
          </button>
        </div>
      </aside>

      <main className="admin-main">
        {activeTab === 'dashboard' && (
          <div>
            <div className="stat-cards-grid">
              <StatCard
                icon={FaShop}
                label="Total Revenue"
                value={`₹${stats.totalRevenue.toFixed(2)}`}
                trend={12}
                colorClass="revenue"
                subtitle="All time earnings"
              />
              <StatCard
                icon={FaBoxArchive}
                label="Total Orders"
                value={stats.totalOrders}
                trend={8}
                colorClass="orders"
                subtitle="Orders processed"
              />
              <StatCard
                icon={FaUsers}
                label="Total Users"
                value={stats.totalUsers}
                trend={5}
                colorClass="users"
                subtitle="Registered customers"
              />
              <StatCard
                icon={FaChartLine}
                label="Products"
                value={stats.totalProducts}
                trend={-2}
                colorClass="products"
                subtitle="Available in store"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-8">
              <div className="admin-section bg-white p-6 rounded-2xl shadow-sm">
                <h2 className="admin-section-title font-bold text-lg mb-2">💰 Today's Revenue</h2>
                <div className="text-3xl font-bold text-green-700">₹{stats.todayRevenue.toFixed(2)}</div>
                <p className="text-xs text-gray-500 mt-2">Generated from today's orders</p>
              </div>
              <div className="admin-section bg-white p-6 rounded-2xl shadow-sm">
                <h2 className="admin-section-title font-bold text-lg mb-2">⏱️ Pending Orders</h2>
                <div className="text-3xl font-bold text-yellow-600">{stats.pendingOrders}</div>
                <p className="text-xs text-gray-500 mt-2">Waiting for processing</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="admin-section bg-white p-6 rounded-2xl shadow-sm">
                <h2 className="admin-section-title font-bold text-lg mb-4">Recent Orders</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 pb-2">
                        <th>Order ID</th>
                        <th>Status</th>
                        <th>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentOrders.map((order) => (
                        <tr key={order.id} className="border-b border-gray-50 py-2">
                          <td className="py-2">#{order.id}</td>
                          <td className="py-2">
                            <span className={`px-2 py-0.5 rounded text-xs bg-green-50 text-green-700`}>{order.status}</span>
                          </td>
                          <td className="py-2">₹{order.total_amount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="admin-section bg-white p-6 rounded-2xl shadow-sm">
                <h2 className="admin-section-title font-bold text-lg mb-4">⚠️ Low Stock Alerts</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 pb-2">
                        <th>Product</th>
                        <th>Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.lowStockProducts.length > 0 ? (
                        stats.lowStockProducts.map((product) => (
                          <tr key={`${product.category}-${product.id}`} className="border-b border-gray-50 py-2">
                            <td className="py-2">{product.name}</td>
                            <td className="py-2 text-red-500 font-semibold">{product.stock} left</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={2} className="py-4 text-center text-gray-500">All products well stocked! 🎉</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab !== 'dashboard' && (
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold mb-4 font-playfair">{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Management</h2>
            <p className="text-gray-500 text-sm">Use this section to monitor and modify {activeTab} information in real-time.</p>
          </div>
        )}
      </main>
    </div>
  );
}
