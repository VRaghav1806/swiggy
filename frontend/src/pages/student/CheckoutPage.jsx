import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, MapPin, Store, XCircle } from 'lucide-react';
import { studentApi } from '../../api/endpoints';
import { ErrorBanner } from '../../components/UiStates';
import { getMealImage } from '../../utils/mealMedia';

export default function CheckoutPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { slot, selectedItems, totalPaise } = state || {};

  const [pendingResult, setPendingResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!slot || !selectedItems) {
    navigate('/student/slots', { replace: true });
    return null;
  }

  const handleReserve = async () => {
    setError('');
    setLoading(true);
    try {
      const idempotencyKey = crypto.randomUUID();
      const res = await studentApi.placeOrder({
        slotInstanceId: slot.id,
        items: selectedItems.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
        idempotencyKey,
      });
      setPendingResult(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulatePayment = async (success) => {
    setError('');
    setLoading(true);
    try {
      await studentApi.completeSimulatorPayment({
        gatewayOrderId: pendingResult.paymentSession.gatewayOrderId,
        success,
      });
      navigate(`/student/orders/${pendingResult.order.id}`, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8 space-y-5">
      <div className="card-3d p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-[#EA580C] mb-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <h1 className="text-title-1">Checkout</h1>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-md shrink-0">
          <Lock className="w-3.5 h-3.5 text-emerald-600" />
          Slot Hold
        </span>
      </div>

      <ErrorBanner message={error} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column — Slot Details & Selected Items with Dish Thumbnails */}
        <div className="lg:col-span-7 card-3d p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-stone-200/80">
            <div className="space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#EA580C]">{slot.windowName}</div>
              <div className="text-title-2 text-lg flex items-center gap-1.5">
                <Store className="w-4 h-4 text-[#EA580C]" />
                {slot.restaurantName}
              </div>
              <div className="text-label-3 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#EA580C]" />
                {slot.pickupPointName}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {selectedItems.map((i) => (
              <div
                key={i.menuItemId}
                className="flex items-center justify-between gap-3 bg-[#FAF8F5] border border-stone-200/80 rounded-xl p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-stone-200/80">
                    <img src={getMealImage(i.name)} alt={i.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-zinc-900 truncate">{i.name}</div>
                    <div className="text-xs text-zinc-500">Qty: {i.quantity}</div>
                  </div>
                </div>
                <span className="font-display text-sm font-bold text-zinc-900 shrink-0">
                  ₹{((i.pricePaise * i.quantity) / 100).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column — Summary & Payment Actions */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card-3d p-6 space-y-5">
            <div className="flex justify-between items-center pb-4 border-b border-stone-200/80">
              <span className="text-sm font-semibold text-zinc-700">Total Payable</span>
              <span className="font-display text-2xl font-extrabold text-[#EA580C]">
                ₹{(totalPaise / 100).toFixed(2)}
              </span>
            </div>

            {!pendingResult ? (
              <button onClick={handleReserve} disabled={loading} className="btn-3d-primary w-full h-11 text-sm">
                {loading ? 'Reserving' : 'Reserve & Pay'}
              </button>
            ) : (
              <div className="bg-[#FAF8F5] rounded-xl p-4 border border-orange-200/80 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-title-2 text-sm">Payment Simulator</span>
                  <span className="text-code-4">{pendingResult.order.orderRef}</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleSimulatePayment(true)}
                    disabled={loading}
                    className="btn-3d-emerald py-3 text-xs sm:text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Pay Success
                  </button>
                  <button
                    onClick={() => handleSimulatePayment(false)}
                    disabled={loading}
                    className="btn-3d-danger py-3 text-xs sm:text-sm"
                  >
                    <XCircle className="w-4 h-4" />
                    Pay Fail
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
