import { useState, useEffect, useRef } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import {
  FaLeaf,
  FaMagnifyingGlass,
  FaRegUser,
  FaBasketShopping,
  FaCompass,
  FaBagShopping,
  FaHeart,
} from "react-icons/fa6";
import { supabase } from "@/lib/supabase";
import { notifyAdmin } from '@/lib/notifications';
import AnnouncementSystem from "@/components/AnnouncementSystem";
import Footer from "@/components/Footer";
import ChatBot from "@/components/ChatBot";

// Pages
import Home from "./pages/Home";
import Categories from "./pages/Categories";
import CategoryDetail from "./pages/CategoryDetail";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Wishlist from "./pages/Wishlist";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import AdminPanel from "./pages/AdminPanel";

function AppLayout() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hideDock, setHideDock] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [storeName, setStoreName] = useState('Our store');
  const [user, setUser] = useState<any>(null);

  const location = useLocation();
  const lastScroll = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);

    const handleScroll = () => {
      const currentScroll = window.scrollY;
      setIsScrolled(currentScroll > 50);

      if (currentScroll > lastScroll.current && currentScroll > 100) {
        setHideDock(true);
      } else {
        setHideDock(false);
      }
      lastScroll.current = currentScroll;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if (e.key === "Escape" && isSearchOpen) {
        closeSearch();
      }
    };

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("keydown", handleKeyDown);
      clearTimeout(timer);
    };
  }, [isSearchOpen]);

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults(null);
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(query)}`
      );
      const data = await response.json();
      setSearchResults(data);
    } catch (error) {
      console.error("Search error:", error);
      setSearchResults({ allResults: [], totalResults: 0 });
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    if (searchQuery.length > 2) {
      const timer = setTimeout(() => {
        handleSearch(searchQuery);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setSearchResults(null);
    }
  }, [searchQuery]);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user || null);
    };
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user || null);

      if (event === 'SIGNED_IN' && session?.user) {
        const lastNotified = sessionStorage.getItem('last_notified_user');
        if (lastNotified !== session.user.id) {
          const provider = session.user.app_metadata.provider;
          if (provider && provider !== 'email') {
             await notifyAdmin('login', {
               email: session.user.email || 'Unknown',
               full_name: session.user.user_metadata.full_name,
               provider: provider.charAt(0).toUpperCase() + provider.slice(1)
             });
             sessionStorage.setItem('last_notified_user', session.user.id);
          }
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const fetchMaintenance = async () => {
      try {
        const { data, error } = await supabase
          .from('store_settings')
          .select('*')
          .eq('id', 1)
          .limit(1);

        if (!error && data && data[0]) {
          const mMode = data[0].maintenanceMode !== undefined ? data[0].maintenanceMode : data[0].maintenancemode;
          const sName = data[0].storeName !== undefined ? data[0].storeName : data[0].storename;
          setMaintenanceMode(Boolean(mMode));
          if (sName) {
            setStoreName(sName);
          }
        }
      } catch (error) {
        // Silent fail
      }
    };

    fetchMaintenance();
  }, []);

  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchQuery("");
    setSearchResults(null);
  };

  const isAdminPath = location.pathname.startsWith('/admin');

  if (maintenanceMode && !isAdminPath) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">
        <div className="max-w-md text-center space-y-4">
          <div className="text-5xl">🛠️</div>
          <h1 className="text-2xl font-semibold">{storeName} is under maintenance</h1>
          <p className="text-slate-300">
            We are applying updates right now. Please check back in a bit.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              className="px-4 py-2 rounded-lg bg-white text-slate-900 font-medium hover:bg-slate-200 transition"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
            <Link
              to="/login"
              className="px-4 py-2 rounded-lg border border-slate-500 text-slate-200 hover:bg-slate-800 transition"
            >
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={`page-loader ${!isLoading ? "fade-out" : ""}`}>
        <div className='loader-content'></div>
      </div>

      {/* Search Overlay */}
      <div className={`search-overlay ${isSearchOpen ? "active" : ""}`}>
        <button className='close-search' onClick={closeSearch}>
          <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
            <line x1='18' y1='6' x2='6' y2='18'></line>
            <line x1='6' y1='6' x2='18' y2='18'></line>
          </svg>
        </button>
        <div className='search-container' style={{ width: "90%", maxWidth: "900px", margin: "0 auto" }}>
          <div style={{ marginBottom: "30px", position: "relative" }}>
            <div style={{ position: "relative", background: "white", borderRadius: "16px", boxShadow: "0 8px 32px rgba(0,0,0,0.1)", border: "2px solid var(--forest-light)", overflow: "hidden" }}>
              <FaMagnifyingGlass style={{ position: "absolute", left: "20px", top: "50%", transform: "translateY(-50%)", fontSize: "1.3rem", color: "var(--forest)", zIndex: 1 }} />
              <input
                type='text'
                className='big-search-input'
                placeholder='Search for plants, flowers, herbs, decor...'
                autoFocus={isSearchOpen}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: "100%", padding: "20px 60px", fontSize: "1.1rem", border: "none", outline: "none" }}
              />
              {isSearching && (
                <div style={{ position: "absolute", right: "20px", top: "50%", transform: "translateY(-50%)" }}>
                  <div className='spinner-border spinner-border-sm text-success' role='status'>
                    <span className='visually-hidden'>Searching...</span>
                  </div>
                </div>
              )}
            </div>
            {searchQuery && (
              <p style={{ marginTop: "12px", fontSize: "0.85rem", color: "#666", paddingLeft: "4px" }}>
                {isSearching ? "Searching..." : searchResults ? `${searchResults.totalResults} results found` : "Type at least 3 characters to search"}
              </p>
            )}
          </div>

          {/* Search Results */}
          {searchResults && searchResults.totalResults > 0 && (
            <div className='search-results' style={{ background: "white", borderRadius: "16px", padding: "24px", maxHeight: "60vh", overflowY: "auto", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
              <h3 style={{ fontFamily: "var(--font-playfair)", color: "var(--forest)", marginBottom: "24px", fontSize: "1.6rem", borderBottom: "2px solid var(--sage)", paddingBottom: "12px" }}>
                {searchResults.totalResults} {searchResults.totalResults === 1 ? "Result" : "Results"} Found
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "20px" }}>
                {searchResults.allResults.map((product: any, index: number) => (
                  <Link
                    key={`${product.source}-${product.id}-${index}`}
                    to={product.categoryLink || "/"}
                    onClick={closeSearch}
                    style={{ border: "2px solid #f0f0f0", borderRadius: "12px", padding: "16px", textDecoration: "none", color: "inherit", display: "block", background: "white" }}
                  >
                    {product.image_url && (
                      <div style={{ width: "100%", height: "160px", borderRadius: "8px", overflow: "hidden", marginBottom: "12px", background: "#f5f5f5" }}>
                        <img src={product.image_url} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                    )}
                    <div style={{ fontSize: "0.75rem", color: "var(--clay)", fontWeight: 600, marginBottom: "6px", textTransform: "uppercase" }}>{product.source}</div>
                    <div style={{ fontWeight: 700, marginBottom: "8px", color: "var(--forest)", fontSize: "1.05rem" }}>{product.name}</div>
                    <div style={{ color: "var(--forest)", fontWeight: 800, fontSize: "1.3rem" }}>₹{product.price}</div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Header */}
      {!isAdminPath && (
        <header className={`site-header ${isScrolled ? "scrolled" : ""}`}>
          <Link to='/' className='brand-logo' style={{ fontFamily: "var(--font-playfair)", fontSize: "1.5rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px" }}>
            <FaLeaf style={{ color: "var(--clay)" }} />
            <span>Sethu Naachi</span>
          </Link>
          <div className='header-actions' style={{ display: "flex", alignItems: "center", gap: "15px" }}>
            <button className='search-btn' onClick={() => setIsSearchOpen(true)}>
              <FaMagnifyingGlass style={{ fontSize: "1.1rem" }} />
            </button>
            <Link to={user ? '/dashboard' : '/login'} className='cart-icon-desk'><FaRegUser /></Link>
            <Link to='/wishlist'><FaHeart /></Link>
            <Link to='/cart' className='cart-icon-desk'><FaBasketShopping /></Link>
          </div>
        </header>
      )}

      {/* Route Outlet */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/categories/:categoryName" element={<CategoryDetail />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/admin" element={<AdminPanel />} />
      </Routes>

      {/* Footer */}
      {!isAdminPath && <Footer />}

      {/* Floating Dock */}
      {!isAdminPath && (
        <div className={`floating-dock-nav ${hideDock ? "hide" : ""}`}>
          <Link to='/' className={`dock-item ${location.pathname === "/" ? "active" : ""}`}>
            <FaCompass />
            <span>Discover</span>
          </Link>
          <Link to='/categories' className={`dock-item ${location.pathname.startsWith("/categories") ? "active" : ""}`}>
            <FaLeaf />
            <span>Shop</span>
          </Link>
          <Link to='/cart' className={`dock-item ${location.pathname === "/cart" ? "active" : ""}`}>
            <FaBagShopping />
            <span>Cart</span>
          </Link>
          <Link to={user ? "/dashboard" : "/login"} className={`dock-item ${location.pathname === "/dashboard" || location.pathname === "/login" ? "active" : ""}`}>
            <FaRegUser />
            <span>Profile</span>
          </Link>
        </div>
      )}

      <AnnouncementSystem />
      <ChatBot />
    </>
  );
}

import ScrollToTop from "@/components/ScrollToTop";

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <AppLayout />
    </Router>
  );
}
