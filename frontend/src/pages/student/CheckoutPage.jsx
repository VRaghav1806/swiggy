import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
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
    <div className="max-w-xl mx-auto p-4 space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Checkout & Slot Reservation</h1>
      <ErrorBanner message={error} />

      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="text-sm font-semibold text-slate-800">{slot.restaurantName}</div>
        <div className="text-xs text-slate-500">
          {slot.windowName} • Pickup: {slot.pickupPointName}
        </div>
        <div className="border-t border-slate-100 pt-2 space-y-1.5">
          {selectedItems.map((i) => (
            <div key={i.menuItemId} className="flex justify-between text-sm">
              <span>
                {i.name} × {i.quantity}
              </span>
              <span>₹{((i.pricePaise * i.quantity) / 100).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-base">
          <span>Total Payable</span>
          <span>₹{(totalPaise / 100).toFixed(2)}</span>
        </div>
      </div>

      {!pendingResult ? (
        <button
          onClick={handleReserve}
          disabled={loading}
          className="w-full bg-swiggy-orange hover:bg-orange-600 text-white font-semibold py-3 rounded-xl text-sm"
        >
          {loading ? 'Reserving Slot...' : 'Reserve Slot & Proceed to Pay'}
        </button>
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-3">
          <div className="text-sm font-bold text-amber-900">
            Slot Hold Acquired (5-minute timer) — Order {pendingResult.order.orderRef}
          </div>
          <p className="text-xs text-amber-800">
            Payment Simulator Mode ({pendingResult.paymentSession?.gatewayOrderId}): Choose an outcome below.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => handleSimulatePayment(true)}
              disabled={loading}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg text-sm"
            >
              Simulate Payment Success
            </button>
            <button
              onClick={() => handleSimulatePayment(false)}
              disabled={loading}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-lg text-sm"
            >
              Simulate Failure
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

