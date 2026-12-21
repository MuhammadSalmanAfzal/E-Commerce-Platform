import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  ShoppingCart,
  User,
  LogOut,
  ShieldAlert,
  Package,
  Search,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export const Navbar: React.FC = () => {
  const { user, isAdmin, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/products');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 flex-shrink-0">
            <div className="bg-sky-600 text-white p-2 rounded-xl shadow-sm">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-900">
              Aura<span className="text-sky-600">Store</span>
            </span>
          </Link>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-md items-center relative"
          >
            <input
              type="text"
              placeholder="Search products, tech, gear..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 text-slate-900 text-sm rounded-full pl-10 pr-4 py-2 border-transparent focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition-all outline-none"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
          </form>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link
              to="/products"
              className="text-slate-600 hover:text-sky-600 transition-colors"
            >
              Catalog
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 rounded-full font-semibold transition"
              >
                <ShieldAlert className="w-4 h-4" />
                Admin Panel
              </Link>
            )}

            {/* Cart Icon (customers & guests only) */}
            {!isAdmin && (
              <Link
                to="/cart"
                className="relative p-2 text-slate-600 hover:text-sky-600 transition"
                title="Shopping Cart"
              >
                <ShoppingCart className="w-5 h-5" />
                {cart && cart.totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-sky-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                    {cart.totalItems}
                  </span>
                )}
              </Link>
            )}

            {/* User Dropdown / Auth Links */}
            {user ? (
              <div className="flex items-center space-x-3">
                {!isAdmin && (
                  <Link
                    to="/orders"
                    className="flex items-center gap-1.5 text-slate-600 hover:text-sky-600 transition"
                  >
                    <Package className="w-4 h-4" />
                    Orders
                  </Link>
                )}
                <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
                  <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full">
                    {user.name.split(' ')[0]}
                  </span>
                  <button
                    onClick={logout}
                    title="Logout"
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-slate-600 hover:text-sky-600 font-semibold transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-sky-600 hover:bg-sky-700 text-white font-medium px-4 py-2 rounded-full shadow-sm hover:shadow transition"
                >
                  Get Started
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile hamburger button */}
          <div className="flex md:hidden items-center space-x-2">
            {!isAdmin && (
              <Link to="/cart" className="relative p-2 text-slate-600">
                <ShoppingCart className="w-5 h-5" />
                {cart && cart.totalItems > 0 && (
                  <span className="absolute top-0 right-0 bg-sky-600 text-white text-xs font-bold rounded-full h-4 w-4 flex items-center justify-center">
                    {cart.totalItems}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-4">
          <form onSubmit={handleSearch} className="flex items-center relative">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 text-slate-900 text-sm rounded-lg pl-10 pr-4 py-2"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          </form>
          <div className="flex flex-col space-y-2 text-sm">
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 font-medium text-slate-700 hover:text-sky-600"
            >
              Browse Catalog
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 font-medium text-amber-700"
              >
                Admin Dashboard
              </Link>
            )}
            {user ? (
              <>
                {!isAdmin && (
                  <Link
                    to="/orders"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 font-medium text-slate-700 hover:text-sky-600"
                  >
                    My Orders
                  </Link>
                )}
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="text-left py-2 text-rose-600 font-medium"
                >
                  Sign Out ({user.name})
                </button>
              </>
            ) : (
              <div className="pt-2 flex flex-col space-y-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-center border border-slate-300 rounded-lg font-medium"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-center bg-sky-600 text-white rounded-lg font-medium"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
