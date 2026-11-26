import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import api from '../../services/api';
import { ApiResponse } from '../../types';

interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  ordersByStatus: {
    pending: number;
    paid: number;
    shipped: number;
    delivered: number;
  };
  lowStockProducts: Array<{
    id: string;
    title: string;
    stock: number;
    price: number;
    imageUrl?: string;
  }>;
  recentOrders: Array<{
    id: string;
    total: number;
    status: string;
    createdAt: string;
    user: { name: string; email: string };
    _count: { items: number };
  }>;
}

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await api.get<ApiResponse<{ stats: DashboardStats }>>('/admin/stats');
        setStats(res.data.data.stats);
      } catch (err) {
        console.error('Failed to load admin stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!stats) {
    return <div className="text-center py-12 text-slate-500">Failed to load analytics.</div>;
  }

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-800 rounded-full text-xs font-bold mb-2 border border-amber-200">
            Administrator Access Only
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Sales & Store Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time monitoring of revenue, product inventory, and order fulfillment.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/products"
            className="px-4 py-2.5 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-bold text-slate-700 shadow-sm transition"
          >
            Manage Products
          </Link>
          <Link
            to="/admin/orders"
            className="px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-md shadow-sky-100 transition"
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Revenue
            </span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            ${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Lifetime store revenue
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Orders
            </span>
            <div className="p-2 bg-sky-50 text-sky-600 rounded-xl">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{stats.totalOrders}</div>
          <p className="text-[11px] text-slate-500 font-medium">Orders placed by customers</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Customers
            </span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{stats.totalCustomers}</div>
          <p className="text-[11px] text-slate-500 font-medium">Active customer accounts</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Products
            </span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{stats.totalProducts}</div>
          <p className="text-[11px] text-slate-500 font-medium">Catalog items in store</p>
        </div>
      </div>

      {/* Orders Status Quick Matrix */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <h3 className="font-extrabold text-base text-slate-900">Orders Status Breakdown</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-amber-50 border border-amber-200/60 p-4 rounded-2xl text-center">
            <span className="text-xs font-bold text-amber-800">Pending</span>
            <p className="text-2xl font-extrabold text-amber-900 mt-1">
              {stats.ordersByStatus.pending}
            </p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200/60 p-4 rounded-2xl text-center">
            <span className="text-xs font-bold text-emerald-800">Paid</span>
            <p className="text-2xl font-extrabold text-emerald-900 mt-1">
              {stats.ordersByStatus.paid}
            </p>
          </div>
          <div className="bg-sky-50 border border-sky-200/60 p-4 rounded-2xl text-center">
            <span className="text-xs font-bold text-sky-800">Shipped</span>
            <p className="text-2xl font-extrabold text-sky-900 mt-1">
              {stats.ordersByStatus.shipped}
            </p>
          </div>
          <div className="bg-purple-50 border border-purple-200/60 p-4 rounded-2xl text-center">
            <span className="text-xs font-bold text-purple-800">Delivered</span>
            <p className="text-2xl font-extrabold text-purple-900 mt-1">
              {stats.ordersByStatus.delivered}
            </p>
          </div>
        </div>
      </div>

      {/* Two Columns: Low Stock & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Low Stock Alerts */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h3 className="font-extrabold text-base text-slate-900">
                Low Stock Alerts (≤ 5 Units)
              </h3>
            </div>
            <Link
              to="/admin/products"
              className="text-xs font-bold text-sky-600 hover:underline"
            >
              Restock
            </Link>
          </div>

          {stats.lowStockProducts.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">
              All inventory levels are healthy! No low-stock items.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {stats.lowStockProducts.map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'}
                      alt={p.title}
                      className="w-9 h-9 object-cover rounded-lg bg-slate-100"
                    />
                    <div>
                      <p className="font-bold text-slate-800 truncate max-w-[200px]">
                        {p.title}
                      </p>
                      <p className="text-slate-400">${p.price.toFixed(2)}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 bg-rose-50 text-rose-700 font-extrabold rounded-full border border-rose-200">
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-extrabold text-base text-slate-900">Recent Customer Orders</h3>
            <Link to="/admin/orders" className="text-xs font-bold text-sky-600 hover:underline">
              View All
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No orders recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {stats.recentOrders.map((o) => (
                <div key={o.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-800">{o.user?.name || 'Customer'}</p>
                    <p className="text-slate-400 text-[11px]">
                      {new Date(o.createdAt).toLocaleDateString()} • {o._count.items} items
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-slate-900">${o.total.toFixed(2)}</span>
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full text-[10px] font-bold">
                      {o.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
