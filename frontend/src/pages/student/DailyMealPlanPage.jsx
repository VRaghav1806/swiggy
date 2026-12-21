import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Clock,
  Plus,
  QrCode,
  Receipt,
  RefreshCw,
  Repeat,
  SkipForward,
  Store,
} from 'lucide-react';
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
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* 3D Hero Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#1C1C1C] via-slate-900 to-slate-800 text-white p-6 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.45)] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-500/20 border border-orange-400/30 text-orange-300 text-[11px] font-bold">
            Daily Kitchen Tie-Up • Pay-As-You-Eat
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Your Daily Meal Schedule</h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Meals auto-schedule from your partnered kitchens. Skip for ₹0 or switch dishes 1–3 hours before meal time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/student/monthly-bill" className="btn-3d-outline bg-white/95 text-slate-900 text-xs sm:text-sm">
            <Receipt className="w-4 h-4 text-swiggy-orange" />
            Monthly Bill
          </Link>
          <button onClick={openTemplateModal} className="btn-3d-primary text-xs sm:text-sm">
            <Plus className="w-4 h-4" />
            Set Default Meal Tie-Up
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadAll} />

      {/* Date Bar + Summary Strip */}
      <div className="card-3d p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-swiggy-orange" />
          <span className="text-sm font-bold text-slate-800">Schedule Date:</span>
          <div className="flex gap-2 ml-2">
            <button
              onClick={() => setDate(today)}
              className={date === today ? 'btn-3d-primary py-1.5 px-3.5 text-xs' : 'btn-3d-outline py-1.5 px-3.5 text-xs'}
            >
              Today ({today})
            </button>
            <button
              onClick={() => setDate(tomorrow)}
              className={
                date === tomorrow ? 'btn-3d-primary py-1.5 px-3.5 text-xs' : 'btn-3d-outline py-1.5 px-3.5 text-xs'
              }
            >
              Tomorrow ({tomorrow})
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="bg-slate-100 rounded-xl px-3 py-1.5 font-semibold text-slate-700">
            Active Meals: <strong className="text-slate-900">{activeCount}</strong>
          </div>
          <div className="bg-orange-50 border border-orange-200 rounded-xl px-3 py-1.5 font-semibold text-orange-900">
            Day Total: <strong className="text-swiggy-orange">₹{(dailyTotalPaise / 100).toFixed(2)}</strong>
          </div>
        </div>
      </div>

      {/* Meal Cards Grid */}
      {loading ? (
        <LoadingSpinner label="Loading your daily meal schedule..." />
      ) : dailyMeals.length === 0 ? (
        <EmptyState
          title="No daily meals scheduled for this day"
          description="Set a default kitchen tie-up once so your lunch or dinner schedules automatically every day."
          action={
            <button onClick={openTemplateModal} className="btn-3d-primary text-xs">
              <Plus className="w-4 h-4" />
              Set Default Meal Tie-Up
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {dailyMeals.map((m) => {
            const skipped = m.status === 'SKIPPED';
            return (
              <div
                key={m.id}
                className={`card-3d-interactive p-5 flex flex-col justify-between gap-4 ${
                  skipped ? 'opacity-80 bg-slate-50/70' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider text-swiggy-orange bg-orange-50 px-2.5 py-0.5 rounded-md border border-orange-100">
                      {m.windowName}
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      {m.mealName} <span className="text-slate-500 font-semibold">× {m.quantity}</span>
                    </h3>
                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-slate-400" />
                      Partner Kitchen: <strong>{m.restaurantName}</strong>
                    </p>
                  </div>

                  <div className="text-right space-y-1.5 shrink-0">
                    <StatusBadge status={m.status} />
                    <div className={`text-base font-black ${skipped ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                      ₹{((m.unitPricePaise * m.quantity) / 100).toFixed(2)}
                    </div>
                    {skipped && <div className="text-xs font-extrabold text-emerald-700">Billed: ₹0.00</div>}
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200/70 rounded-xl px-3.5 py-2 flex items-center justify-between text-xs text-slate-600">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-swiggy-orange" />
                    Skip / Swap Cutoff
                  </span>
                  <span className="font-bold text-slate-900">
                    {new Date(m.orderCutoffAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {/* Clear, Aligned Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  {m.canModify && !skipped && (
                    <>
                      <button onClick={() => openSwapModal(m)} className="btn-3d-outline text-xs py-2">
                        <RefreshCw className="w-3.5 h-3.5" />
                        Swap Meal
                      </button>
                      <button onClick={() => handleSkip(m.id)} className="btn-3d-danger text-xs py-2">
                        <SkipForward className="w-3.5 h-3.5" />
                        Skip (₹0)
                      </button>
                    </>
                  )}
                  {m.orderId && !skipped && (
                    <Link
                      to={`/student/orders/${m.orderId}`}
                      className={`btn-3d-emerald text-xs py-2 ${!m.canModify ? 'sm:col-span-3' : ''}`}
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      Open QR Pass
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
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Repeat className="w-4 h-4 text-swiggy-orange" />
            My Default Daily Kitchen Tie-Ups
          </h2>
          <button onClick={openTemplateModal} className="btn-3d-outline text-xs py-1.5 px-3">
            + Add / Edit Tie-Up
          </button>
        </div>

        {templates.length === 0 ? (
          <p className="text-xs text-slate-500">No recurring meal templates configured yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {templates.map((t) => (
              <div
                key={t.id}
                className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="text-xs font-extrabold text-swiggy-orange uppercase">{t.windowName}</div>
                  <div className="text-sm font-bold text-slate-900">
                    {t.mealName} × {t.quantity}
                  </div>
                  <div className="text-xs text-slate-500">
                    {t.restaurantName} • ₹{((t.unitPricePaise * t.quantity) / 100).toFixed(2)}/day
                  </div>
                </div>
                <button
                  onClick={() => handleToggleTemplate(t)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border-b-2 transition ${
                    t.active
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      : 'bg-slate-200 text-slate-700 border-slate-300'
                  }`}
                >
                  {t.active ? 'Auto-Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {pickerMode && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSavePicker} className="card-3d max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900">
              {pickerMode.type === 'SWAP'
                ? `Swap Meal for ${pickerMode.entry.windowName}`
                : 'Set Default Daily Kitchen Tie-Up'}
            </h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Partnered Kitchen &amp; Window</label>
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
                    {s.windowName} — {s.restaurantName} ({s.remainingCapacity} slots left)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Meal Dish</label>
              <select
                value={selectedMenuItemId}
                onChange={(e) => setSelectedMenuItemId(e.target.value)}
                className="input-3d"
              >
                {menuItems.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — ₹{(m.pricePaise / 100).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Quantity</label>
              <input
                type="number"
                min="1"
                max="3"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="input-3d"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setPickerMode(null)} className="btn-3d-outline flex-1 text-sm">
                Cancel
              </button>
              <button type="submit" className="btn-3d-primary flex-1 text-sm">
                Save Choice
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
