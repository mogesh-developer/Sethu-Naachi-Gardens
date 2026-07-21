import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaLeaf
} from 'react-icons/fa6';
import { supabase } from '@/lib/supabase';
import { notifyAdmin } from '@/lib/notifications';
import { toast } from 'react-hot-toast';

export default function RegisterPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    AOS.init({ duration: 800, once: true });
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          }
        }
      });

      if (signUpError) throw signUpError;

      if (data.user) {
        await notifyAdmin('register', {
          email: email,
          full_name: fullName,
          provider: 'Email/Password'
        });

        toast.success("Registration successful! Welcome to Sethu Naachi.");
        navigate('/');
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-root pt-28 pb-20 min-h-screen flex items-center justify-center bg-[#fbf9f4]">
      <div className="login-card w-full max-w-md bg-white p-8 rounded-3xl shadow-xl border border-gray-100" data-aos="zoom-in">

        {/* Header */}
        <div className="login-header text-center mb-8">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '15px' }}>
            <span
              style={{
                width: '50px',
                height: '50px',
                background: '#e8f5e9',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--forest-dark)',
                fontSize: '1.5rem'
              }}
            >
              <FaLeaf />
            </span>
          </div>
          <h1 className="text-3xl font-bold font-playfair text-gray-900 mb-2">Create Account</h1>
          <p className="text-gray-500 text-sm">Join us and start your green journey today.</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 text-sm border border-red-100">
            {error}
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleRegister} className="space-y-5">
          {/* Full Name */}
          <div className="form-group">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
            <div className="input-wrapper relative">
              <FaUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                className="form-input w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
            <div className="input-wrapper relative">
              <FaEnvelope className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                className="form-input w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
            <div className="input-wrapper relative">
              <FaLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input w-full pl-11 pr-11 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button type="submit" className="w-full py-4 bg-green-800 text-white font-bold rounded-xl hover:bg-green-900 transition-all shadow-lg shadow-green-900/10 active:scale-[0.98]" disabled={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className="relative my-8 text-center text-xs text-gray-400">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
          <span className="relative bg-white px-3">Already have an account?</span>
        </div>

        {/* Login */}
        <div className="text-center text-sm font-semibold">
          <Link to="/login" className="text-green-700 hover:text-green-800 inline-flex items-center gap-1.5">
            Sign In Here <FaArrowRight style={{ fontSize: '0.8rem' }} />
          </Link>
        </div>

      </div>
    </div>
  );
}
