import { Link } from "react-router-dom";
import {
  FaLeaf,
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaYoutube,
  FaLocationDot,
  FaPhone,
  FaEnvelope,
  FaAngleRight,
  FaHeart,
} from "react-icons/fa6";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white pt-10 pb-6 mt-auto relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 via-emerald-500 to-teal-600"></div>
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-green-500 rounded-full opacity-5 blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-500 rounded-full opacity-5 blur-3xl pointer-events-none"></div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-500/10 rounded-lg flex items-center justify-center text-green-400">
                <FaLeaf className="text-lg" />
              </div>
              <span className="font-playfair text-xl font-bold tracking-wide text-white">
                Sethu Naachi
              </span>
            </div>
            <p className="text-gray-400 leading-relaxed text-xs">
              Your trusted partner in bringing nature home. We provide the finest selection of plants to transform your space into a green sanctuary.
            </p>
            <div className="flex gap-3 pt-2">
              {[
                { icon: FaFacebookF, href: "#" },
                { icon: FaInstagram, href: "#" },
                { icon: FaTwitter, href: "#" },
                { icon: FaYoutube, href: "#" },
              ].map((social, idx) => (
                <a
                  key={idx}
                  href={social.href}
                  className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-green-500 hover:text-white transition-all duration-300 transform hover:-translate-y-1 text-sm"
                >
                  <social.icon />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-playfair text-base font-semibold text-green-400 mb-4 relative inline-block">
              Quick Links
              <span className="absolute -bottom-2 left-0 w-1/2 h-0.5 bg-green-500/50 rounded-full"></span>
            </h3>
            <ul className="space-y-2">
              {[
                { label: "Home", href: "/" },
                { label: "Shop Categories", href: "/categories" },
                { label: "Blog & Tips", href: "/blog" },
                { label: "My Cart", href: "/cart" },
                { label: "My Profile", href: "/dashboard" },
              ].map((link, idx) => (
                <li key={idx}>
                  <Link 
                    to={link.href}
                    className="text-gray-400 hover:text-green-400 transition-colors flex items-center gap-2 group text-xs"
                  >
                    <FaAngleRight className="text-[10px] opacity-0 group-hover:opacity-100 transition-opacity -ml-3 group-hover:ml-0" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-playfair text-base font-semibold text-green-400 mb-4 relative inline-block">
              Categories
              <span className="absolute -bottom-2 left-0 w-1/2 h-0.5 bg-green-500/50 rounded-full"></span>
            </h3>
            <ul className="space-y-2">
              {[
                { label: "Indoor Plants", href: "/categories/indoor" },
                { label: "Outdoor Plants", href: "/categories/outdoor" },
                { label: "Flowering Plants", href: "/categories/flower-plants" },
                { label: "Herbal Plants", href: "/categories/herbal" },
              ].map((link, idx) => (
                <li key={idx}>
                  <Link 
                    to={link.href}
                    className="text-gray-400 hover:text-green-400 transition-colors flex items-center gap-2 group text-xs"
                  >
                    <FaAngleRight className="text-[10px] opacity-0 group-hover:opacity-100 transition-opacity -ml-3 group-hover:ml-0" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-playfair text-base font-semibold text-green-400 mb-4 relative inline-block">
              Get In Touch
              <span className="absolute -bottom-2 left-0 w-1/2 h-0.5 bg-green-500/50 rounded-full"></span>
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-gray-400 text-xs group">
                <div className="mt-1 w-6 h-6 rounded-lg bg-gray-800 flex items-center justify-center text-green-500 shrink-0 group-hover:bg-green-500 group-hover:text-white transition-colors">
                  <FaLocationDot className="text-xs" />
                </div>
                <a 
                  href="https://share.google/Jhjy91954YNklehjg" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors leading-relaxed"
                >
                  Sivagangai Main Road, Thiruppathur
                </a>
              </li>
              <li className="flex items-center gap-3 text-gray-400 text-xs group">
                <div className="w-6 h-6 rounded-lg bg-gray-800 flex items-center justify-center text-green-500 shrink-0 group-hover:bg-green-500 group-hover:text-white transition-colors">
                  <FaPhone className="text-xs" />
                </div>
                <span className="hover:text-white transition-colors">+91 96263 71612</span>
              </li>
              <li className="flex items-center gap-3 text-gray-400 text-xs group">
                <div className="w-6 h-6 rounded-lg bg-gray-800 flex items-center justify-center text-green-500 shrink-0 group-hover:bg-green-500 group-hover:text-white transition-colors">
                  <FaEnvelope className="text-xs" />
                </div>
                <span className="hover:text-white transition-colors">contact@sethunaachi.shop</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-xs text-center md:text-left">
            &copy; {new Date().getFullYear()} Sethu Naachi Nursery. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-800/50 px-3 py-1.5 rounded-full border border-gray-700/50">
            <span>Created by</span>
            <FaHeart className="text-red-500 animate-pulse text-[10px]" />
            <span className="font-semibold text-gray-300">Kaavalar Developers</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
