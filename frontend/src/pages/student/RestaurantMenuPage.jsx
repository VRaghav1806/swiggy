import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingBag } from 'lucide-react';
import { studentApi } from '../../api/endpoints';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';

export default function RestaurantMenuPage() {
  const { restaurantId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const slot = state?.slot;

  const [items, setItems] = useState([]);
  const [cart, setCart] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slot) {
      navigate('/student/slots', { replace: true });
      return;
    }
    studentApi
      .getRestaurantMenu(restaurantId)
      .then((res) => setItems(res.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [restaurantId]);

  const totalCount = Object.values(cart).reduce((sum, q) => sum + q, 0);
  const totalPaise = items.reduce((sum, item) => sum + (cart[item.id] || 0) * item.pricePaise, 0);

  const updateQty = (itemId, delta) => {
    const current = cart[itemId] || 0;
    const next = current + delta;
    if (next < 0) return;
    if (delta > 0 && totalCount >= 3) {
      setError('Maximum 3 items allowed per BreakSure order.');
      return;
    }
    setError('');
    setCart({ ...cart, [itemId]: next });
  };

  const handleCheckout = () => {
    const selectedItems = items
      .filter((i) => (cart[i.id] || 0) > 0)
      .map((i) => ({ menuItemId: i.id, name: i.name, pricePaise: i.pricePaise, quantity: cart[i.id] }));
    navigate('/student/checkout', { state: { slot, selectedItems, totalPaise } });
  };

  if (!slot) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 pb-32 space-y-5">
      <div className="card-3d p-5 flex items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-swiggy-orange mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Slots
          </button>
          <h1 className="text-xl font-black text-slate-900">{slot.restaurantName} — Break Menu</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {slot.windowName} • Pickup at <strong>{slot.pickupPointName}</strong> • Max 3 items/order
          </p>
        </div>
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner label="Loading Break Menu..." />
      ) : items.length === 0 ? (
        <EmptyState title="No Break Menu items available" />
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {items.map((item) => {
            const qty = cart[item.id] || 0;
            return (
              <div
                key={item.id}
                className="card-3d p-4 sm:p-5 flex items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-3.5 h-3.5 rounded-sm border-2 flex items-center justify-center ${
                        item.veg ? 'border-emerald-600' : 'border-rose-600'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${item.veg ? 'bg-emerald-600' : 'bg-rose-600'}`}
                      />
                    </span>
                    <h3 className="font-extrabold text-base text-slate-900">{item.name}</h3>
                  </div>
                  {item.description && <p className="text-xs text-slate-500">{item.description}</p>}
                  <p className="text-base font-black text-slate-900 pt-1">₹{(item.pricePaise / 100).toFixed(2)}</p>
                </div>

                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 border-b-2 rounded-xl px-2.5 py-1.5 shadow-sm">
                  <button
                    onClick={() => updateQty(item.id, -1)}
                    className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:text-swiggy-orange active:scale-95"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-6 text-center text-sm font-black text-slate-900">{qty}</span>
                  <button
                    onClick={() => updateQty(item.id, 1)}
                    className="w-7 h-7 rounded-lg bg-swiggy-orange text-white flex items-center justify-center hover:bg-orange-600 active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {totalCount > 0 && (
        <div className="fixed bottom-20 md:bottom-5 left-0 right-0 px-4 z-30">
          <div className="max-w-4xl mx-auto bg-slate-900 text-white rounded-2xl p-4 flex items-center justify-between shadow-[0_20px_40px_-10px_rgba(15,23,42,0.55)] border border-slate-700">
            <div className="flex items-center gap-3 text-sm">
              <div className="w-10 h-10 rounded-xl bg-swiggy-orange/20 text-swiggy-orange flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">{totalCount} item(s) selected</div>
                <div className="text-base font-black">₹{(totalPaise / 100).toFixed(2)}</div>
              </div>
            </div>
            <button onClick={handleCheckout} className="btn-3d-primary text-sm px-5 py-2.5">
              Proceed to Checkout →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
