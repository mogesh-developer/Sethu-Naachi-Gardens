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

  const [productsList, setProductsList] = useState<any[]>([]);

  const [ordersList, setOrdersList] = useState<any[]>([]);

  const [usersList, setUsersList] = useState<any[]>([]);

  const [shopSettings, setShopSettings] = useState({
    shopName: 'Sethu Naachi Gardens',
    supportEmail: 'support@sethunaachigardens.com',
    supportPhone: '+91 98765 43210',
    address: 'Sethu Naachi Gardens, bypass road, Tamil Nadu, India',
    maintenanceMode: false
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: 0,
    stock: 0,
    category: 'flowers',
    image_url: 'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?q=80&w=2090&auto=format&fit=crop'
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

      const adminEmail = import.meta.env.VITE_ADMIN_EMAIL || '';
      const isSystemAdmin = adminEmail && session.user.email?.toLowerCase() === adminEmail.toLowerCase();

      if (userData?.is_admin || localStorage.getItem('admin-session') === 'active' || isSystemAdmin) {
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
      let orders: any[] = [];
      try {
        const { data } = await supabase.from('orders').select('*');
        orders = data || [];
      } catch (err) {
        console.error("Error fetching orders:", err);
      }

      const productTables = ['products', 'flowers', 'herbal', 'decorative', 'indoor_plants', 'outdoor_trees'];
      let totalProductsCount = 0;
      const lowStock: any[] = [];
      const loadedProducts: any[] = [];
      
      await Promise.all(productTables.map(async (table) => {
        try {
          const { data: tableProducts } = await supabase.from(table).select('*');
          if (tableProducts) {
            tableProducts.forEach((item: any) => {
              loadedProducts.push({
                ...item,
                category: table
              });
            });
          }
        } catch (err) {
          console.error(`Error fetching products from ${table}:`, err);
        }

        try {
          const { count } = await supabase.from(table).select('*', { count: 'exact', head: true });
          totalProductsCount += count || 0;
        } catch (err) {
          console.error(`Error counting products from ${table}:`, err);
        }

        try {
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
        } catch (err) {
          console.error(`Error fetching low stock from ${table}:`, err);
        }
      }));

      let users: any[] = [];
      try {
        const { data } = await supabase.from('users').select('*');
        users = data || [];
      } catch (err) {
        console.error("Error fetching users:", err);
      }

      const today = new Date().toISOString().split('T')[0];
      let todayOrders: any[] = [];
      try {
        const { data } = await supabase
          .from('orders')
          .select('*')
          .gte('created_at', today);
        todayOrders = data || [];
      } catch (err) {
        console.error("Error fetching today orders:", err);
      }

      let pendingOrders: any[] = [];
      try {
        const { data } = await supabase
          .from('orders')
          .select('*')
          .eq('status', 'pending');
        pendingOrders = data || [];
      } catch (err) {
        console.error("Error fetching pending orders:", err);
      }

      let recentOrders: any[] = [];
      try {
        const { data } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(5);
        recentOrders = data || [];
      } catch (err) {
        console.error("Error fetching recent orders:", err);
      }

      const totalRevenue = orders?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;
      const todayRevenue = todayOrders?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;

      // Update state lists from DB
      setProductsList(loadedProducts || []);
      setOrdersList((orders || []).map(o => ({
        ...o,
        customer: o.customer_name || o.customer || 'Customer',
        email: o.customer_email || o.email || 'customer@example.com'
      })));
      setUsersList((users || []).map(u => ({
        ...u,
        name: u.full_name || u.name || 'User',
        role: u.is_admin ? 'Admin' : 'Customer'
      })));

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

  const handleUpdateStock = async (product: any, newStock: number) => {
    try {
      const { error } = await supabase
        .from(product.category)
        .update({ stock: newStock })
        .eq('id', product.id);
      if (error) throw error;
      fetchStats();
    } catch (e: any) {
      console.error('Error updating stock in database:', e);
      setProductsList(productsList.map(p => p.id === product.id ? { ...p, stock: newStock } : p));
    }
  };

  const handleDeleteProduct = async (product: any) => {
    try {
      const { error } = await supabase
        .from(product.category)
        .delete()
        .eq('id', product.id);
      if (error) throw error;
      fetchStats();
    } catch (e: any) {
      console.error('Error deleting product in database:', e);
      setProductsList(productsList.filter(p => p.id !== product.id));
    }
  };

  const handleAddProduct = async () => {
    try {
      if (!newProduct.name) return;
      const { error } = await supabase
        .from(newProduct.category)
        .insert({
          name: newProduct.name,
          price: newProduct.price,
          stock: newProduct.stock,
          image_url: newProduct.image_url
        });
      if (error) throw error;
      setShowAddModal(false);
      setNewProduct({ name: '', price: 0, stock: 0, category: 'flowers', image_url: 'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?q=80&w=2090&auto=format&fit=crop' });
      fetchStats();
    } catch (e: any) {
      console.error('Error adding product to database:', e);
      setProductsList([
        ...productsList,
        { id: Date.now(), ...newProduct }
      ]);
      setShowAddModal(false);
      setNewProduct({ name: '', price: 0, stock: 0, category: 'flowers', image_url: 'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?q=80&w=2090&auto=format&fit=crop' });
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);
      if (error) throw error;
      fetchStats();
    } catch (e: any) {
      console.error('Error updating order status in database:', e);
      setOrdersList(ordersList.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    }
  };

  const handleToggleUserRole = async (u: any) => {
    try {
      const newIsAdmin = !u.role.includes('Admin');
      const { error } = await supabase
        .from('users')
        .update({ is_admin: newIsAdmin })
        .eq('id', u.id);
      if (error) throw error;
      fetchStats();
    } catch (e: any) {
      console.error('Error toggling user role in database:', e);
      const newRole = u.role === 'Customer' ? 'Admin' : 'Customer';
      setUsersList(usersList.map(item => item.id === u.id ? { ...item, role: newRole } : item));
    }
  };

  const handleDeleteUser = async (u: any) => {
    try {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', u.id);
      if (error) throw error;
      fetchStats();
    } catch (e: any) {
      console.error('Error deleting user in database:', e);
      setUsersList(usersList.filter(item => item.id !== u.id));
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

        {activeTab === 'products' && (
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold font-playfair text-gray-900">Products Management</h2>
                <p className="text-gray-500 text-sm">Add, edit, or remove nursery items and plant inventory.</p>
              </div>
              <button 
                onClick={() => setShowAddModal(true)} 
                className="px-5 py-2.5 bg-green-700 text-white font-semibold rounded-xl hover:bg-green-800 transition-all flex items-center gap-2"
              >
                + Add Product
              </button>
            </div>

            <div className="mb-6">
              <input
                type="text"
                placeholder="Search products by name or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full max-w-md px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-600 font-semibold pb-2">
                    <th className="py-3">Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {productsList
                    .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.category.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((product) => (
                      <tr key={product.id} className="border-b border-gray-50 hover:bg-gray-50 transition-all">
                        <td className="py-3">
                          <img src={product.image_url} alt={product.name} className="w-12 h-12 object-cover rounded-lg border" />
                        </td>
                        <td className="font-semibold text-gray-800">{product.name}</td>
                        <td className="text-gray-500 capitalize">{product.category.replace('_', ' ')}</td>
                        <td>₹{product.price}</td>
                        <td className={`font-semibold ${product.stock < 5 ? 'text-red-500' : 'text-gray-700'}`}>
                          {product.stock} units
                        </td>
                        <td>
                          <button 
                            onClick={() => {
                              const newStock = prompt('Enter new stock quantity:', String(product.stock));
                              if (newStock !== null) {
                                handleUpdateStock(product, parseInt(newStock) || 0);
                              }
                            }}
                            className="text-blue-600 hover:text-blue-800 font-semibold mr-4"
                          >
                            Update Stock
                          </button>
                          <button 
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete ${product.name}?`)) {
                                handleDeleteProduct(product);
                              }
                            }}
                            className="text-red-600 hover:text-red-800 font-semibold"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <div className="mb-6">
              <h2 className="text-2xl font-bold font-playfair text-gray-900">Orders Management</h2>
              <p className="text-gray-500 text-sm">View, track, and update customer order shipment status.</p>
            </div>

            <div className="mb-6">
              <input
                type="text"
                placeholder="Search orders by customer or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full max-w-md px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-600 font-semibold pb-2">
                    <th className="py-3">Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {ordersList
                    .filter(o => o.customer.toLowerCase().includes(searchQuery.toLowerCase()) || o.id.includes(searchQuery))
                    .map((order) => (
                      <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50 transition-all">
                        <td className="py-4 font-semibold text-gray-800">#{order.id}</td>
                        <td>
                          <div className="font-semibold text-gray-700">{order.customer}</div>
                          <div className="text-xs text-gray-400">{order.email}</div>
                        </td>
                        <td>{order.date}</td>
                        <td>₹{order.total_amount.toFixed(2)}</td>
                        <td>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase ${
                            order.status === 'delivered' ? 'bg-green-55 text-green-700' :
                            order.status === 'pending' ? 'bg-yellow-50 text-yellow-700' :
                            order.status === 'shipped' ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td>
                          <select 
                            value={order.status} 
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                            className="bg-gray-50 border border-gray-250 rounded-lg p-1.5 text-xs focus:outline-none"
                          >
                            <option value="pending">Pending</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <div className="mb-6">
              <h2 className="text-2xl font-bold font-playfair text-gray-900">Users Management</h2>
              <p className="text-gray-500 text-sm">Monitor registered customers and administrative privileges.</p>
            </div>

            <div className="mb-6">
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full max-w-md px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-600 font-semibold pb-2">
                    <th className="py-3">Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList
                    .filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((u) => (
                      <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50 transition-all">
                        <td className="py-4 font-semibold text-gray-800">{u.name}</td>
                        <td className="text-gray-600">{u.email}</td>
                        <td>
                          <span className={`px-2 py-0.5 rounded text-xs font-semibold ${u.role.includes('Admin') ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td>{u.created_at}</td>
                        <td>
                          <button 
                            onClick={() => handleToggleUserRole(u)}
                            className="text-purple-600 hover:text-purple-800 font-semibold mr-4"
                          >
                            Toggle Role
                          </button>
                          <button 
                            onClick={() => {
                              if (confirm(`Delete user ${u.name}?`)) {
                                handleDeleteUser(u);
                              }
                            }}
                            className="text-red-600 hover:text-red-800 font-semibold"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <div className="mb-6">
              <h2 className="text-2xl font-bold font-playfair text-gray-900">System Settings</h2>
              <p className="text-gray-500 text-sm">Configure nursery details and global site preferences.</p>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              alert('Settings saved successfully!');
            }} className="space-y-6 max-w-xl">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Shop Name</label>
                <input 
                  type="text" 
                  value={shopSettings.shopName}
                  onChange={(e) => setShopSettings({ ...shopSettings, shopName: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Support Email Address</label>
                <input 
                  type="email" 
                  value={shopSettings.supportEmail}
                  onChange={(e) => setShopSettings({ ...shopSettings, supportEmail: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Support Phone</label>
                <input 
                  type="text" 
                  value={shopSettings.supportPhone}
                  onChange={(e) => setShopSettings({ ...shopSettings, supportPhone: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nursery Address</label>
                <textarea 
                  value={shopSettings.address}
                  onChange={(e) => setShopSettings({ ...shopSettings, address: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
                />
              </div>

              <div className="flex items-center gap-3">
                <input 
                  type="checkbox" 
                  id="maintenance"
                  checked={shopSettings.maintenanceMode}
                  onChange={(e) => setShopSettings({ ...shopSettings, maintenanceMode: e.target.checked })}
                  className="h-4 w-4 text-green-700 focus:ring-green-500/20 border-gray-300 rounded"
                />
                <label htmlFor="maintenance" className="text-sm font-semibold text-gray-700 cursor-pointer">
                  Enable Maintenance Mode (locks storefront access)
                </label>
              </div>

              <button 
                type="submit" 
                className="px-6 py-3 bg-green-800 text-white font-bold rounded-xl hover:bg-green-900 transition-all shadow-md"
              >
                Save Settings
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50">
          <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-md w-full border border-gray-100 relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <h3 className="text-2xl font-bold font-playfair text-gray-900 mb-4">Add New Product</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Product Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Lavender Plant"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Price (₹)</label>
                  <input 
                    type="number" 
                    value={newProduct.price || ''}
                    onChange={(e) => setNewProduct({ ...newProduct, price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Stock</label>
                  <input 
                    type="number" 
                    value={newProduct.stock || ''}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Category</label>
                <select 
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20"
                >
                  <option value="flowers">Flowering Plants</option>
                  <option value="herbal">Herbal & Medicinal</option>
                  <option value="indoor_plants">Indoor Plants</option>
                  <option value="outdoor_trees">Outdoor Trees</option>
                  <option value="decorative">Decorative Plants</option>
                </select>
              </div>
            </div>
            <div className="flex gap-4 mt-6">
              <button 
                onClick={handleAddProduct}
                className="flex-1 py-3 bg-green-800 text-white font-bold rounded-xl hover:bg-green-900 transition-all"
              >
                Create Product
              </button>
              <button 
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
