import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Clock, Plus, QrCode, Receipt, RefreshCw, Repeat, SkipForward, Store } from 'lucide-react';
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

  const [pickerMode, setPickerMode] = useState(null);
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

  const activeCount = dailyMeals.filter((m) => m.status !== 'SKIPPED').length;
  const dailyTotalPaise = dailyMeals.reduce((sum, m) => sum + (m.status === 'SKIPPED' ? 0 : m.totalPaise), 0);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">
      {/* Level 1 Warm Orange Gradient Banner (Zero Black) */}
      <div className="rounded-3xl bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#FC8019] text-white p-6 shadow-[0_16px_34px_-12px_rgba(234,88,12,0.45)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-heading font-bold">
            Daily Kitchen Tie-Up
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Daily Meal Schedule
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link to="/student/monthly-bill" className="btn-3d-outline text-xs py-2.5 px-3.5">
            <Receipt className="w-4 h-4 text-[#EA580C]" />
            Monthly Bill
          </Link>
          <button onClick={openTemplateModal} className="btn-3d-deep text-xs py-2.5 px-3.5">
            <Plus className="w-4 h-4" />
            New Tie-Up
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadAll} />

      {/* Date & Totals Strip */}
      <div className="card-3d p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-[#EA580C]" />
          <button
            onClick={() => setDate(today)}
            className={date === today ? 'btn-3d-primary py-1.5 px-3.5 text-xs' : 'btn-3d-outline py-1.5 px-3.5 text-xs'}
          >
            Today
          </button>
          <button
            onClick={() => setDate(tomorrow)}
            className={
              date === tomorrow ? 'btn-3d-primary py-1.5 px-3.5 text-xs' : 'btn-3d-outline py-1.5 px-3.5 text-xs'
            }
          >
            Tomorrow
          </button>
        </div>

        <div className="flex items-center gap-2.5 text-xs font-heading font-bold">
          <span className="bg-[#FFF7ED] border border-orange-200 text-[#9A3412] rounded-xl px-3 py-1.5">
            Meals: {activeCount}
          </span>
          <span className="bg-[#FFEDD5] border border-orange-300 text-[#7C2D12] rounded-xl px-3 py-1.5">
            Total: ₹{(dailyTotalPaise / 100).toFixed(2)}
          </span>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading schedule" />
      ) : dailyMeals.length === 0 ? (
        <EmptyState
          title="No meals scheduled"
          action={
            <button onClick={openTemplateModal} className="btn-3d-primary text-xs">
              <Plus className="w-4 h-4" />
              Set Meal Tie-Up
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {dailyMeals.map((m) => {
            const skipped = m.status === 'SKIPPED';
            return (
              <div key={m.id} className="card-3d-interactive p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="inline-block text-[11px] font-heading font-bold uppercase tracking-wider text-[#EA580C] bg-[#FFF7ED] px-2.5 py-0.5 rounded-md border border-orange-200">
                      {m.windowName}
                    </span>
                    <h3 className="text-title-2 text-lg">
                      {m.mealName} × {m.quantity}
                    </h3>
                    <div className="text-label-3 flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-[#EA580C]" />
                      {m.restaurantName}
                    </div>
                  </div>

                  <div className="text-right space-y-1.5 shrink-0">
                    <StatusBadge status={m.status} />
                    <div className={`font-display text-base font-extrabold ${skipped ? 'text-orange-400 line-through' : 'text-[#7C2D12]'}`}>
                      ₹{((m.unitPricePaise * m.quantity) / 100).toFixed(2)}
                    </div>
                    {skipped && <div className="text-xs font-heading font-bold text-emerald-700">₹0.00</div>}
                  </div>
                </div>

                <div className="bg-[#FFF7ED] border border-orange-200/80 rounded-xl px-3.5 py-2 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-[#9A3412]">
                    <Clock className="w-3.5 h-3.5 text-[#EA580C]" />
                    Cutoff
                  </span>
                  <span className="text-code-4">
                    {new Date(m.orderCutoffAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {/* Single-Row Clean Action Buttons */}
                <div className="grid grid-cols-3 gap-2">
                  {m.canModify && !skipped && (
                    <>
                      <button onClick={() => openSwapModal(m)} className="btn-3d-outline text-xs py-2 px-2">
                        <RefreshCw className="w-3.5 h-3.5" />
                        Swap
                      </button>
                      <button onClick={() => handleSkip(m.id)} className="btn-3d-danger text-xs py-2 px-2">
                        <SkipForward className="w-3.5 h-3.5" />
                        Skip
                      </button>
                    </>
                  )}
                  {m.orderId && !skipped && (
                    <Link
                      to={`/student/orders/${m.orderId}`}
                      className={`btn-3d-emerald text-xs py-2 px-2 ${!m.canModify ? 'col-span-3' : ''}`}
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

      {/* Recurring Tie-Up Templates */}
      <div className="card-3d p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-title-2 flex items-center gap-2">
            <Repeat className="w-4 h-4 text-[#EA580C]" />
            Recurring Tie-Up Templates
          </h2>
          <button onClick={openTemplateModal} className="btn-3d-outline text-xs py-1.5 px-3">
            + Add
          </button>
        </div>

        {templates.length === 0 ? (
          <div className="text-label-3">No templates set</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {templates.map((t) => (
              <div
                key={t.id}
                className="bg-[#FFF7ED] border border-orange-200 rounded-xl p-3.5 flex items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="text-[11px] font-heading font-bold text-[#EA580C] uppercase">{t.windowName}</div>
                  <div className="text-sm font-heading font-bold text-[#7C2D12]">
                    {t.mealName} × {t.quantity}
                  </div>
                  <div className="text-label-3 text-xs">
                    {t.restaurantName} | ₹{((t.unitPricePaise * t.quantity) / 100).toFixed(2)}
                  </div>
                </div>
                <button
                  onClick={() => handleToggleTemplate(t)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-heading font-bold border-b-2 transition ${
                    t.active
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      : 'bg-orange-100 text-[#9A3412] border-orange-300'
                  }`}
                >
                  {t.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {pickerMode && (
        <div className="fixed inset-0 bg-[#7C2D12]/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSavePicker} className="card-3d max-w-md w-full p-6 space-y-4">
            <h3 className="text-title-2">
              {pickerMode.type === 'SWAP' ? `Swap ${pickerMode.entry.windowName}` : 'New Daily Meal Tie-Up'}
            </h3>
            <div>
              <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1">Kitchen &amp; Window</label>
              <select
                value={selectedSlotId}
                onChange={(e) => loadMenuForSlot(e.target.value)}
                className="input-3d"
              >
                {(pickerMode.type === 'SWAP'
                  ? slots.filter((s) => s.collectionWindowId === pickerMode.entry.collectionWindowId)
                  : slots
                ).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.windowName} | {s.restaurantName} ({s.remainingCapacity} left)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1">Meal Dish</label>
              <select
                value={selectedMenuItemId}
                onChange={(e) => setSelectedMenuItemId(e.target.value)}
                className="input-3d"
              >
                {menuItems.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} | ₹{(m.pricePaise / 100).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1">Quantity</label>
              <input
                type="number"
                min="1"
                max="3"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="input-3d"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button type="button" onClick={() => setPickerMode(null)} className="btn-3d-outline text-sm">
                Cancel
              </button>
              <button type="submit" className="btn-3d-primary text-sm">
                Confirm
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
