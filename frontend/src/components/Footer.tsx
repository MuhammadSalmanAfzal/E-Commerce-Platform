import React from 'react';
import { ShoppingBag, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="bg-sky-500 text-white p-2 rounded-xl">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                Aura<span className="text-sky-400">Store</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Engineered with modern full-stack web standards: React, Node.js, Express, PostgreSQL, Prisma, and Docker.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Explore
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/products" className="hover:text-white transition">All Products</Link>
              </li>
              <li>
                <Link to="/products?category=electronics" className="hover:text-white transition">Electronics</Link>
              </li>
              <li>
                <Link to="/products?category=fashion" className="hover:text-white transition">Fashion & Apparel</Link>
              </li>
              <li>
                <Link to="/products?category=home-living" className="hover:text-white transition">Home Living</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Account
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/cart" className="hover:text-white transition">Cart</Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-white transition">Order History</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">Sign In</Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition">Register</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Demo Credentials
            </h4>
            <div className="text-xs space-y-2 bg-slate-800/80 p-3.5 rounded-xl border border-slate-700/60 font-mono text-slate-300">
              <div>
                <p className="text-sky-400 font-bold">Admin Account:</p>
                <p>admin@ecommerce.com</p>
                <p className="text-slate-400">AdminPassword123!</p>
              </div>
              <div className="pt-2 border-t border-slate-700">
                <p className="text-emerald-400 font-bold">Customer Account:</p>
                <p>customer@ecommerce.com</p>
                <p className="text-slate-400">CustomerPassword123!</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} AuraStore Platform. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for portfolio showcase
          </p>
        </div>
      </div>
    </footer>
  );
};
