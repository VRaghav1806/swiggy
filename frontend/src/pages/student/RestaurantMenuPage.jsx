import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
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
    <div className="max-w-3xl mx-auto p-4 pb-24 space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <h1 className="text-lg font-bold text-slate-900">{slot.restaurantName} — Break Menu</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          {slot.windowName} • Pickup at {slot.pickupPointName} • Max 3 items/order
        </p>
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner label="Loading Break Menu..." />
      ) : items.length === 0 ? (
        <EmptyState title="No Break Menu items available" />
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const qty = cart[item.id] || 0;
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-3 h-3 rounded-sm border flex items-center justify-center ${
                        item.veg ? 'border-green-600' : 'border-red-600'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${item.veg ? 'bg-green-600' : 'bg-red-600'}`}
                      />
                    </span>
                    <h3 className="font-semibold text-sm text-slate-900">{item.name}</h3>
                  </div>
                  {item.description && <p className="text-xs text-slate-500 mt-1">{item.description}</p>}
                  <p className="text-sm font-bold text-slate-900 mt-1.5">₹{(item.pricePaise / 100).toFixed(2)}</p>
                </div>

                <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-2 py-1">
                  <button onClick={() => updateQty(item.id, -1)} className="p-1 text-slate-600 hover:text-swiggy-orange">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-5 text-center text-sm font-bold">{qty}</span>
                  <button onClick={() => updateQty(item.id, 1)} className="p-1 text-slate-600 hover:text-swiggy-orange">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {totalCount > 0 && (
        <div className="fixed bottom-4 left-0 right-0 px-4">
          <div className="max-w-3xl mx-auto bg-swiggy-dark text-white rounded-xl p-3.5 flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-2 text-sm">
              <ShoppingBag className="w-4 h-4 text-swiggy-orange" />
              <span>
                {totalCount} item(s) • <strong>₹{(totalPaise / 100).toFixed(2)}</strong>
              </span>
            </div>
            <button
              onClick={handleCheckout}
              className="bg-swiggy-orange hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-semibold"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

