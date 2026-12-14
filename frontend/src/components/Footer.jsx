import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ShieldCheck, HelpCircle, Heart } from 'lucide-react';

function Footer() {
  return (
    <footer className="bg-forest-900 text-gray-300 pt-16 pb-8 border-t border-forest-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-forest-800/80">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-forest-700 text-white shadow">
                <span className="text-xl">🐄</span>
              </span>
              <span className="text-2xl font-black tracking-tight text-white font-serif">
                Pashu<span className="text-gold-400 font-sans">Bazaar</span>
              </span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
              India's transparent, digital livestock marketplace. Empowering farmers and breeders to buy, sell, compare, and inquire about indigenous cattle, dairy buffaloes, and livestock with confidence.
            </p>
            <div className="flex items-center gap-2 pt-2 text-xs text-gold-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Direct farmer-to-buyer transactions • No middlemen commission</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Livestock Categories</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/buy-animals?category=Cow" className="hover:text-gold-400 transition-colors">
                  Dairy Cows (Gir, Sahiwal)
                </Link>
              </li>
              <li>
                <Link to="/buy-animals?category=Buffalo" className="hover:text-gold-400 transition-colors">
                  Buffaloes (Murrah, Jaffarabadi)
                </Link>
              </li>
              <li>
                <Link to="/buy-animals?category=Goat" className="hover:text-gold-400 transition-colors">
                  Goats (Jamnapari, Sirohi, Beetal)
                </Link>
              </li>
              <li>
                <Link to="/buy-animals?category=Sheep" className="hover:text-gold-400 transition-colors">
                  Sheep (Nellore, Marwari)
                </Link>
              </li>
              <li>
                <Link to="/buy-animals?category=Bull" className="hover:text-gold-400 transition-colors">
                  Working Bulls &amp; Oxen
                </Link>
              </li>
              <li className="pt-1 border-t border-forest-800">
                <Link to="/categories" className="text-gold-400 font-semibold hover:text-gold-300 transition-colors">
                  All Categories Directory &rarr;
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links & Tools */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Market Tools</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/buy-animals" className="hover:text-gold-400 transition-colors">
                  Browse All Livestock
                </Link>
              </li>
              <li>
                <Link to="/sell-animal" className="hover:text-gold-400 transition-colors">
                  List Your Animal Free
                </Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-gold-400 transition-colors">
                  Side-by-Side Comparison
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="hover:text-gold-400 transition-colors">
                  Saved Animals
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-gold-400 transition-colors">
                  Seller Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Help & Support */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Trust &amp; Legal</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-gold-400 transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-gold-400 transition-colors">
                  Trust &amp; Safety Guidelines
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-gold-400 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-gold-400 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-gold-400 transition-colors">
                  Contact Support &amp; Help
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>
            &copy; {new Date().getFullYear()} PashuBazaar Technologies India. All rights reserved.
          </p>
          <p className="text-center sm:text-right text-gray-400">
            Always inspect livestock in person and verify vaccination certificates before releasing payment.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
