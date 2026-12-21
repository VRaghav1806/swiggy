import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Lock, XCircle } from 'lucide-react';
import { studentApi } from '../../api/endpoints';
import { ErrorBanner } from '../../components/UiStates';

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
    <div className="max-w-xl mx-auto px-4 py-6 space-y-5">
      <h1 className="text-title-1">Checkout</h1>
      <ErrorBanner message={error} />

      <div className="card-3d p-6 space-y-4">
        <div className="flex items-start justify-between border-b border-orange-100 pb-4">
          <div>
            <div className="text-xs font-heading font-bold uppercase text-[#EA580C]">{slot.windowName}</div>
            <div className="text-title-2 text-lg">{slot.restaurantName}</div>
            <div className="text-label-3 mt-0.5">{slot.pickupPointName}</div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-heading font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            <Lock className="w-3 h-3" />
            Slot Hold
          </span>
        </div>

        <div className="space-y-2">
          {selectedItems.map((i) => (
            <div key={i.menuItemId} className="flex justify-between text-sm font-medium text-[#7C2D12]">
              <span>
                {i.name} × {i.quantity}
              </span>
              <span className="font-bold">₹{((i.pricePaise * i.quantity) / 100).toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-orange-200 pt-3 flex justify-between items-center">
          <span className="text-sm font-heading font-bold text-[#9A3412]">Total Payable</span>
          <span className="font-display text-2xl font-extrabold text-[#EA580C]">₹{(totalPaise / 100).toFixed(2)}</span>
        </div>
      </div>

      {!pendingResult ? (
        <button onClick={handleReserve} disabled={loading} className="btn-3d-primary w-full py-3.5 text-sm">
          {loading ? 'Reserving' : 'Reserve & Pay'}
        </button>
      ) : (
        <div className="card-3d-tint p-5 space-y-4 border-orange-300">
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
  );
}
