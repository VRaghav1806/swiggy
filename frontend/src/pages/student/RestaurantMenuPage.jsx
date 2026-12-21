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
      setError('Maximum 3 items per order.');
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
    <div className="max-w-4xl mx-auto px-4 py-6 pb-36 space-y-5">
      <div className="card-3d p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1 text-xs font-heading font-bold text-[#9A3412] hover:text-[#EA580C] mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <h1 className="text-title-1">{slot.restaurantName}</h1>
        </div>
        <div className="flex items-center gap-2 text-xs font-heading font-bold">
          <span className="bg-[#FFF7ED] text-[#9A3412] border border-orange-200 px-3 py-1 rounded-full">
            {slot.windowName}
          </span>
          <span className="bg-[#FFEDD5] text-[#7C2D12] border border-orange-300 px-3 py-1 rounded-full">
            Max 3 Items
          </span>
        </div>
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner label="Loading menu" />
      ) : items.length === 0 ? (
        <EmptyState title="No items available" />
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {items.map((item) => {
            const qty = cart[item.id] || 0;
            return (
              <div key={item.id} className="card-3d p-4 sm:p-5 flex items-center justify-between gap-4">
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
                    <h3 className="text-title-2">{item.name}</h3>
                  </div>
                  <p className="font-display text-base font-extrabold text-[#EA580C]">
                    ₹{(item.pricePaise / 100).toFixed(2)}
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-[#FFF7ED] border border-orange-200 border-b-2 rounded-xl px-2.5 py-1.5">
                  <button
                    onClick={() => updateQty(item.id, -1)}
                    className="w-7 h-7 rounded-lg bg-white border border-orange-200 flex items-center justify-center text-[#9A3412] hover:text-[#EA580C]"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-6 text-center text-sm font-display font-extrabold text-[#7C2D12]">{qty}</span>
                  <button
                    onClick={() => updateQty(item.id, 1)}
                    className="w-7 h-7 rounded-lg bg-[#EA580C] text-white flex items-center justify-center hover:bg-[#C2410C]"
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
        <div className="fixed bottom-[76px] md:bottom-5 left-0 right-0 px-4 z-30">
          <div className="max-w-4xl mx-auto bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#FC8019] text-white rounded-2xl p-4 flex items-center justify-between shadow-[0_18px_36px_-8px_rgba(194,65,12,0.55)] border border-orange-300/40">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-orange-100">{totalCount} Item(s)</div>
                <div className="font-display text-lg font-extrabold">₹{(totalPaise / 100).toFixed(2)}</div>
              </div>
            </div>
            <button onClick={handleCheckout} className="btn-3d-outline text-xs sm:text-sm px-5 py-2.5">
              Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
