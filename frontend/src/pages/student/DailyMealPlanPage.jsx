import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Clock, Plus, QrCode, Receipt, RefreshCw, Repeat, SkipForward, Store, Utensils } from 'lucide-react';
import { mealPlanApi, studentApi } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';
import AnimatedVideoBanner from '../../components/AnimatedVideoBanner';
import { getMealImage } from '../../utils/mealMedia';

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
  const skippedCount = dailyMeals.filter((m) => m.status === 'SKIPPED').length;
  const activeTemplatesCount = templates.filter((t) => t.active).length;
  const dailyTotalPaise = dailyMeals.reduce((sum, m) => sum + (m.status === 'SKIPPED' ? 0 : m.totalPaise), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8 space-y-5">
      {/* Clean Split-Hero: White Command Card + Dedicated 16:9 Video Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 card-3d p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-orange-50 border border-orange-200/80 text-[#C2410C] text-[11px] font-semibold">
                Daily Kitchen Tie-Up
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
                Daily Meal Schedule
              </h1>
              <p className="text-xs sm:text-sm text-zinc-500">
                Swap or skip scheduled meals before cutoff — ₹0 billed on skipped days.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link to="/student/monthly-bill" className="btn-3d-outline text-xs py-2 px-3">
                <Receipt className="w-4 h-4 text-[#EA580C]" />
                Monthly Bill
              </Link>
              <button onClick={openTemplateModal} className="btn-3d-primary text-xs py-2 px-3">
                <Plus className="w-4 h-4" />
                New Tie-Up
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Meals Today</span>
                <Utensils className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-zinc-900 mt-1">{activeCount}</div>
            </div>
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Skipped (₹0)</span>
                <SkipForward className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-emerald-700 mt-1">{skippedCount}</div>
            </div>
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Active Tie-Ups</span>
                <Repeat className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-[#EA580C] mt-1">{activeTemplatesCount}</div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-3">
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

            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="bg-orange-50 border border-orange-200/80 text-zinc-800 rounded-lg px-3 py-1.5">
                Meals: {activeCount}
              </span>
              <span className="bg-[#FAF8F5] border border-stone-200 text-[#EA580C] rounded-lg px-3 py-1.5 font-bold">
                Total: ₹{(dailyTotalPaise / 100).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex items-center">
          <AnimatedVideoBanner
            variant="card"
            mp4Src="/media/student-dishes-reel.mp4"
            posterSrc="/media/dishes/thali.jpg"
            badge="Fresh Break Meals"
            caption="Thali · Masala Dosa · Dum Biryani · Chai"
          />
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadAll} />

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
              <div key={m.id} className="group card-3d-interactive p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-stone-200/90 bg-stone-100">
                      <img
                        src={getMealImage(m.mealName)}
                        alt={m.mealName}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#EA580C] bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200/70">
                        {m.windowName}
                      </span>
                      <h3 className="text-title-2 text-base sm:text-lg leading-snug">
                        {m.mealName} × {m.quantity}
                      </h3>
                      <div className="text-label-3 flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                        <span className="truncate">{m.restaurantName}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right space-y-1.5 shrink-0">
                    <StatusBadge status={m.status} />
                    <div className={`font-display text-base font-bold ${skipped ? 'text-zinc-400 line-through' : 'text-zinc-900'}`}>
                      ₹{((m.unitPricePaise * m.quantity) / 100).toFixed(2)}
                    </div>
                    {skipped && <div className="text-xs font-semibold text-emerald-700">₹0.00</div>}
                  </div>
                </div>

                <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-lg px-3.5 py-2 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-zinc-700">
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {templates.map((t) => (
              <div
                key={t.id}
                className="group bg-[#FAF8F5] border border-stone-200/90 hover:border-orange-300/80 rounded-xl p-3 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-stone-200/80">
                    <img
                      src={getMealImage(t.mealName)}
                      alt={t.mealName}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-[11px] font-semibold text-[#EA580C] uppercase">{t.windowName}</div>
                    <div className="text-sm font-semibold text-zinc-900 truncate">
                      {t.mealName} × {t.quantity}
                    </div>
                    <div className="text-label-3 text-xs truncate">
                      {t.restaurantName} | ₹{((t.unitPricePaise * t.quantity) / 100).toFixed(2)}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleToggleTemplate(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition shrink-0 ${
                    t.active
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-white text-zinc-700 border-stone-200 hover:bg-stone-50'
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
