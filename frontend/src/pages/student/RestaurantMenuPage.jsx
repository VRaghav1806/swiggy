import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingBag } from 'lucide-react';
import { studentApi } from '../../api/endpoints';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';
import { getMealImage, getRestaurantImage } from '../../utils/mealMedia';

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-36 space-y-5">
      <div className="card-3d p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-stone-200/90 bg-stone-100">
            <img
              src={getRestaurantImage(slot.restaurantName)}
              alt={slot.restaurantName}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-[#EA580C] mb-1 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
            <h1 className="text-title-1 truncate">{slot.restaurantName}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold shrink-0">
          <span className="bg-[#FAF8F5] text-zinc-700 border border-stone-200 px-3 py-1 rounded-md">
            {slot.windowName}
          </span>
          <span className="bg-orange-50 text-[#C2410C] border border-orange-200/80 px-3 py-1 rounded-md">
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => {
            const qty = cart[item.id] || 0;
            return (
              <div
                key={item.id}
                className="group card-3d-interactive p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 border border-stone-200/90 bg-stone-100">
                    <img
                      src={getMealImage(item.name)}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-3.5 h-3.5 rounded-sm border-2 flex items-center justify-center shrink-0 ${
                          item.veg ? 'border-emerald-600' : 'border-rose-600'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${item.veg ? 'bg-emerald-600' : 'bg-rose-600'}`}
                        />
                      </span>
                      <h3 className="text-title-2 truncate">{item.name}</h3>
                    </div>
                    {item.description && (
                      <p className="text-label-3 text-xs line-clamp-2">{item.description}</p>
                    )}
                    <p className="font-display text-base font-bold text-[#EA580C]">
                      ₹{(item.pricePaise / 100).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-[#FAF8F5] border border-stone-200 rounded-lg px-2 py-1.5 shrink-0">
                  <button
                    onClick={() => updateQty(item.id, -1)}
                    className="w-7 h-7 rounded-md bg-white border border-stone-200 flex items-center justify-center text-zinc-700 hover:border-orange-300 hover:text-[#EA580C] transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center text-sm font-display font-bold text-zinc-900">{qty}</span>
                  <button
                    onClick={() => updateQty(item.id, 1)}
                    className="w-7 h-7 rounded-md bg-[#EA580C] text-white flex items-center justify-center hover:bg-[#DC4E09] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {totalCount > 0 && (
        <div className="fixed bottom-[76px] md:bottom-5 left-0 right-0 px-4 z-30">
          <div className="max-w-7xl mx-auto bg-zinc-900 text-white rounded-xl p-4 flex items-center justify-between shadow-[0_14px_34px_-8px_rgba(0,0,0,0.40)] border border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#EA580C] flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-medium text-zinc-400">{totalCount} Item(s)</div>
                <div className="font-display text-lg font-bold">₹{(totalPaise / 100).toFixed(2)}</div>
              </div>
            </div>
            <button onClick={handleCheckout} className="btn-3d-primary text-xs sm:text-sm px-5 py-2.5">
              Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
