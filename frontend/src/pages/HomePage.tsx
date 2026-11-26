import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  Layers,
} from 'lucide-react';
import api from '../services/api';
import { Product, Category, ApiResponse } from '../types';
import { ProductCard } from '../components/ProductCard';

export const HomePage: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          api.get<ApiResponse<{ products: Product[] }>>('/products?limit=8&sort=newest'),
          api.get<ApiResponse<{ categories: Category[] }>>('/categories'),
        ]);
        setFeaturedProducts(prodRes.data.data.products);
        setCategories(catRes.data.data.categories);
      } catch (err) {
        console.error('Failed to load home data', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 text-white p-8 md:p-16 lg:p-20 shadow-2xl">
        <div className="relative z-10 max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Next-Gen Shopping Experience
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Curated Quality for Modern Living.
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            Discover cutting-edge electronics, premium apparel, and elevated home essentials crafted for speed, style, and longevity.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold px-7 py-3.5 rounded-full shadow-lg shadow-sky-500/25 transition transform hover:-translate-y-0.5"
            >
              Explore Catalog <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/products?category=electronics"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-6 py-3.5 rounded-full backdrop-blur border border-white/10 transition"
            >
              Electronics
            </Link>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute right-0 top-0 -mt-20 -mr-20 w-96 h-96 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-20 bottom-0 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
      </section>

      {/* Feature Badges */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-7xl mx-auto">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-start space-x-4">
          <div className="p-3 bg-sky-50 text-sky-600 rounded-xl">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">Complimentary Shipping</h4>
            <p className="text-xs text-slate-500 mt-1">Free express delivery on all orders over $75.</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-start space-x-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">Secure Checkout</h4>
            <p className="text-xs text-slate-500 mt-1">End-to-end encrypted transactions via Stripe test mode.</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-start space-x-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <RotateCcw className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">30-Day Easy Returns</h4>
            <p className="text-xs text-slate-500 mt-1">No questions asked return policy with instant refunds.</p>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Shop by Category</h2>
            <p className="text-sm text-slate-500 mt-1">Find exactly what you need with specialized collections</p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1"
          >
            All Categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="group bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-sky-300 shadow-sm hover:shadow-md transition text-center"
            >
              <div className="w-12 h-12 mx-auto rounded-xl bg-slate-100 group-hover:bg-sky-50 group-hover:text-sky-600 text-slate-700 flex items-center justify-center transition">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm mt-3 group-hover:text-sky-600 transition">
                {cat.name}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {cat._count?.products !== undefined ? `${cat._count.products} Products` : 'Browse collection'}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Featured Products</h2>
            <p className="text-sm text-slate-500 mt-1">Handpicked bestsellers and newly arrived essentials</p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-80 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
