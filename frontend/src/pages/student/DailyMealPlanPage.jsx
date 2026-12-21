import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Repeat, SkipForward, RefreshCw, QrCode, Receipt } from 'lucide-react';
import { mealPlanApi, studentApi } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';

export default function DailyMealPlanPage() {
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [date, setDate] = useState(today);
  const [dailyMeals, setDailyMeals] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal state for swapping a day's meal OR adding/updating a recurring template
  const [pickerMode, setPickerMode] = useState(null); // { type: 'SWAP', entry } or { type: 'TEMPLATE' }
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [menuItems, setMenuItems] = useState([]);
  const [selectedMenuItemId, setSelectedMenuItemId] = useState('');
  const [quantity, setQuantity] = useState(1);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [dRes, tRes, sRes] = await Promise.all([
        mealPlanApi.getDailySchedule(date),
        mealPlanApi.getTemplates(),
        studentApi.getSlots(date),
      ]);
      setDailyMeals(dRes.data || []);
      setTemplates(tRes.data || []);
      setSlots(sRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [date]);

  const loadMenuForSlot = async (slotId) => {
    setSelectedSlotId(String(slotId));
    const slot = slots.find((s) => s.id === Number(slotId));
    if (!slot) return;
    const res = await studentApi.getRestaurantMenu(slot.restaurantId);
    const list = res.data || [];
    setMenuItems(list);
    if (list.length > 0) setSelectedMenuItemId(String(list[0].id));
  };

  const openSwapModal = async (entry) => {
    setPickerMode({ type: 'SWAP', entry });
    const matching = slots.filter((s) => s.collectionWindowId === entry.collectionWindowId);
    const first = matching[0] || slots[0];
    if (first) await loadMenuForSlot(first.id);
  };

  const openTemplateModal = async () => {
    setPickerMode({ type: 'TEMPLATE' });
    if (slots.length > 0) await loadMenuForSlot(slots[0].id);
  };

  const handleSavePicker = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (pickerMode.type === 'SWAP') {
        await mealPlanApi.swapMeal(pickerMode.entry.id, {
          slotInstanceId: Number(selectedSlotId),
          menuItemId: Number(selectedMenuItemId),
          quantity: Number(quantity),
        });
      } else {
        await mealPlanApi.saveTemplate({
          slotInstanceId: Number(selectedSlotId),
          menuItemId: Number(selectedMenuItemId),
          quantity: Number(quantity),
        });
      }
      setPickerMode(null);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSkip = async (entryId) => {
    setError('');
    try {
      await mealPlanApi.skipMeal(entryId);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleTemplate = async (t) => {
    try {
      await mealPlanApi.toggleTemplate(t.id, !t.active);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Daily Kitchen Tie-Up &amp; Meal Plan</h1>
          <p className="text-xs text-slate-500">
            Set your default daily meals. Skip or swap 1–3 hours before meal time — pay only for what you eat at month end.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/student/monthly-bill"
            className="inline-flex items-center gap-1.5 bg-slate-900 text-white text-xs font-semibold px-3 py-2 rounded-lg"
          >
            <Receipt className="w-3.5 h-3.5" />
            Monthly Bill
          </Link>
          <button
            onClick={openTemplateModal}
            className="bg-swiggy-orange hover:bg-orange-600 text-white text-xs font-semibold px-3 py-2 rounded-lg"
          >
            + Set Default Meal Tie-Up
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadAll} />

      {/* Daily Schedule */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
            <CalendarDays className="w-4 h-4 text-swiggy-orange" />
            Daily Meal Schedule
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => setDate(today)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                date === today ? 'bg-swiggy-orange text-white border-swiggy-orange' : 'bg-white text-slate-700'
              }`}
            >
              Today ({today})
            </button>
            <button
              onClick={() => setDate(tomorrow)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                date === tomorrow ? 'bg-swiggy-orange text-white border-swiggy-orange' : 'bg-white text-slate-700'
              }`}
            >
              Tomorrow ({tomorrow})
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading your daily meal schedule..." />
        ) : dailyMeals.length === 0 ? (
          <EmptyState
            title="No daily meals scheduled for this day"
            description="Click '+ Set Default Meal Tie-Up' above to auto-schedule your daily lunch or dinner."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dailyMeals.map((m) => {
              const skipped = m.status === 'SKIPPED';
              return (
                <div key={m.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase text-swiggy-orange">{m.windowName}</span>
                      <h3 className="text-base font-bold text-slate-900">
                        {m.mealName} × {m.quantity}
                      </h3>
                      <p className="text-xs text-slate-500">Kitchen: {m.restaurantName}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <StatusBadge status={m.status} />
                      <div className="text-sm font-bold text-slate-900">
                        {skipped ? '₹0.00 (Skipped)' : `₹${(m.totalPaise / 100).toFixed(2)}`}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-500">
                    Modify/Skip cutoff: {new Date(m.orderCutoffAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {m.canModify && !skipped && (
                      <>
                        <button
                          onClick={() => openSwapModal(m)}
                          className="inline-flex items-center gap-1 border border-slate-300 hover:bg-slate-50 text-xs font-semibold px-3 py-1.5 rounded-lg"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Change Meal / Kitchen
                        </button>
                        <button
                          onClick={() => handleSkip(m.id)}
                          className="inline-flex items-center gap-1 border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold px-3 py-1.5 rounded-lg"
                        >
                          <SkipForward className="w-3.5 h-3.5" />
                          Skip Today (₹0)
                        </button>
                      </>
                    )}
                    {m.orderId && !skipped && (
                      <Link
                        to={`/student/orders/${m.orderId}`}
                        className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold px-3 py-1.5 rounded-lg ml-auto"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        QR Pass
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recurring Tie-Up Templates */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
          <Repeat className="w-4 h-4 text-swiggy-orange" />
          My Recurring Daily Tie-Up Templates
        </h2>
        {templates.length === 0 ? (
          <p className="text-xs text-slate-500">No recurring meal templates configured yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {templates.map((t) => (
              <div key={t.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900">{t.windowName}:</span> {t.mealName} × {t.quantity} from{' '}
                  <strong>{t.restaurantName}</strong> (₹{((t.unitPricePaise * t.quantity) / 100).toFixed(2)}/day when taken)
                </div>
                <button
                  onClick={() => handleToggleTemplate(t)}
                  className={`px-2.5 py-1 rounded-full font-semibold ${
                    t.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {t.active ? 'Auto-Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Swap / Template Modal */}
      {pickerMode && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSavePicker} className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">
              {pickerMode.type === 'SWAP' ? `Change Meal for ${pickerMode.entry.windowName}` : 'Set Recurring Daily Meal Tie-Up'}
            </h3>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Partnered Kitchen &amp; Window</label>
              <select
                value={selectedSlotId}
                onChange={(e) => loadMenuForSlot(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                {(pickerMode.type === 'SWAP'
                  ? slots.filter((s) => s.collectionWindowId === pickerMode.entry.collectionWindowId)
                  : slots
                ).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.windowName} — {s.restaurantName} ({s.remainingCapacity} slots left)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Meal Dish</label>
              <select
                value={selectedMenuItemId}
                onChange={(e) => setSelectedMenuItemId(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                {menuItems.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — ₹{(m.pricePaise / 100).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Quantity</label>
              <input
                type="number"
                min="1"
                max="3"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPickerMode(null)}
                className="flex-1 border border-slate-300 py-2 rounded-lg text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-swiggy-orange text-white py-2 rounded-lg text-sm font-semibold"
              >
                Confirm Choice
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

