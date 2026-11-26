import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Package,
  Truck,
  CreditCard,
  MapPin,
} from 'lucide-react';
import api from '../services/api';
import { Order, ApiResponse } from '../types';

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const isNewlyPlaced = searchParams.get('success') === 'true';

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        const res = await api.get<ApiResponse<{ order: Order }>>(`/orders/${id}`);
        setOrder(res.data.data.order);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load order');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 max-w-md mx-auto space-y-4">
        <h2 className="text-xl font-bold text-slate-800">{error || 'Order not found'}</h2>
        <Link
          to="/orders"
          className="inline-block px-5 py-2.5 bg-sky-600 text-white rounded-full text-xs font-semibold"
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-sky-600 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to My Orders
        </Link>
      </div>

      {/* Success Banner if just placed */}
      {isNewlyPlaced && (
        <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-3xl flex items-start gap-4">
          <div className="p-2 bg-emerald-100 text-emerald-700 rounded-2xl flex-shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-extrabold text-emerald-900 text-lg">Thank you for your order!</h3>
            <p className="text-emerald-700 text-xs sm:text-sm">
              Your payment has been confirmed and our warehouse is preparing your package for shipment.
            </p>
          </div>
        </div>
      )}

      {/* Main Order Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <span className="text-xs font-mono text-slate-400 block">ORDER ID</span>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              #{order.id}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400 block font-semibold">STATUS</span>
            <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-extrabold rounded-full mt-1">
              {order.status}
            </span>
          </div>
        </div>

        {/* Info Grid: Shipping and Payment */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-sky-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Shipping Address
              </h4>
              <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                {order.shippingAddress || 'Standard Delivery'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CreditCard className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Payment Info
              </h4>
              <p className="text-sm font-semibold text-slate-800">
                Method: {order.paymentMethod.replace('_', ' ').toUpperCase()}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">Payment Verified</p>
            </div>
          </div>
        </div>

        {/* Order Items Table */}
        <div className="space-y-4">
          <h3 className="font-extrabold text-base text-slate-900">Purchased Items</h3>
          <div className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={item.product.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'}
                    alt={item.product.title}
                    className="w-14 h-14 object-cover rounded-xl bg-slate-100 border border-slate-200"
                  />
                  <div>
                    <h5 className="font-bold text-slate-800 text-sm">{item.product.title}</h5>
                    <p className="text-xs text-slate-400">
                      ${item.price.toFixed(2)} × {item.quantity}
                    </p>
                  </div>
                </div>

                <span className="font-extrabold text-slate-900 text-sm">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Total calculation */}
        <div className="pt-6 border-t border-slate-100 flex justify-end">
          <div className="w-full sm:w-64 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-bold text-slate-900">${order.total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span className="font-bold text-emerald-600">FREE</span>
            </div>
            <div className="pt-3 border-t border-slate-200 flex justify-between font-extrabold text-base text-slate-900">
              <span>Order Total</span>
              <span className="text-xl text-sky-600">${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
