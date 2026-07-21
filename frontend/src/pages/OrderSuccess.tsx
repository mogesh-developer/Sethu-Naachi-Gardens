import { Suspense, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FaCircleCheck, FaBagShopping, FaHouse } from 'react-icons/fa6';
import AOS from 'aos';
import 'aos/dist/aos.css';
import AuthWrapper from '@/components/AuthWrapper';

function OrderSuccessContent() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');

  useEffect(() => {
    AOS.init({ duration: 800, once: true });
  }, []);

  return (
    <AuthWrapper>
      <div className="success-page-root pt-28 pb-20 min-h-screen flex items-center justify-center bg-[#fbf9f4]">
      <div className="success-card w-full max-w-md bg-white p-8 rounded-3xl shadow-xl border border-gray-100 text-center" data-aos="zoom-in">
        
        {/* Icon */}
        <div className="success-icon-wrapper text-5xl text-green-500 mb-6 flex justify-center">
          <FaCircleCheck />
        </div>

        {/* Heading */}
        <h1 className="success-title text-3xl font-bold font-playfair text-gray-900 mb-2">Order Placed Successfully!</h1>
        <p className="text-gray-500 text-sm mb-4">Thank you for bringing nature home.</p>
        
        {orderId && (
          <p style={{ marginTop: '10px', fontSize: '0.9rem', color: '#888' }}>
            Order ID: <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--forest-dark)' }}>#{orderId}</span>
          </p>
        )}

        {/* Info Box */}
        <div className="success-message-box bg-green-50 p-6 rounded-2xl border border-green-100 my-6">
          <p className="text-green-800 font-bold mb-2">
            🎉 We've received your order!
          </p>
          <p className="text-sm text-green-700 leading-relaxed">
            We'll send you a confirmation email with order details and tracking information shortly.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="flex-1 py-3 px-6 bg-green-800 text-white font-bold rounded-xl hover:bg-green-900 transition-all shadow-lg shadow-green-900/10 flex items-center justify-center gap-2"
          >
            <FaHouse /> Continue
          </Link>
          
          <Link
            to="/dashboard"
            className="flex-1 py-3 px-6 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
          >
            <FaBagShopping /> View Orders
          </Link>
        </div>

      </div>
    </div>
  </AuthWrapper>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="success-page-root pt-28 pb-20 min-h-screen flex items-center justify-center bg-[#fbf9f4]">Loading...</div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}
