import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { restaurantApi } from '../../api/endpoints';
import { ErrorBanner, LoadingSpinner } from '../../components/UiStates';
import { getMealImage } from '../../utils/mealMedia';

export default function BreakMenuManagePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', description: '', priceRupees: '', isVeg: true });

  const load = async () => {
    setLoading(true);
    try {
      const res = await restaurantApi.getMenu();
      setItems(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await restaurantApi.createMenuItem({
        name: form.name,
        description: form.description,
        pricePaise: Math.round(Number(form.priceRupees) * 100),
        isVeg: form.isVeg,
        isAvailable: true,
      });
      setForm({ name: '', description: '', priceRupees: '', isVeg: true });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleAvailability = async (item) => {
    try {
      await restaurantApi.updateMenuItem(item.id, {
        name: item.name,
        description: item.description,
        pricePaise: item.pricePaise,
        isVeg: item.veg,
        isAvailable: !item.available,
      });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8 space-y-5">
      <div className="card-3d p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-orange-50 text-[#EA580C] flex items-center justify-center border border-orange-200/80 shrink-0">
            <Plus className="w-5 h-5" />
          </div>
          <h1 className="text-title-1">Break Menu</h1>
        </div>
        <span className="px-3 py-1 rounded-md text-xs font-semibold bg-[#FAF8F5] text-zinc-700 border border-stone-200 shrink-0">
          {items.length} Dish(es)
        </span>
      </div>

      <ErrorBanner message={error} onRetry={load} />

      <form onSubmit={handleCreate} className="card-3d p-5 grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
        <div className="sm:col-span-4 space-y-1">
          <label className="block text-xs font-semibold text-zinc-700">Meal Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-3d"
            placeholder="Paneer Roll"
          />
        </div>
        <div className="sm:col-span-3 space-y-1">
          <label className="block text-xs font-semibold text-zinc-700">Tag</label>
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-3d"
            placeholder="Quick Pack"
          />
        </div>
        <div className="sm:col-span-2 space-y-1">
          <label className="block text-xs font-semibold text-zinc-700">Price (₹)</label>
          <input
            type="number"
            required
            min="10"
            value={form.priceRupees}
            onChange={(e) => setForm({ ...form, priceRupees: e.target.value })}
            className="input-3d"
            placeholder="99"
          />
        </div>
        <div className="sm:col-span-3 flex items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
            <input
              type="checkbox"
              checked={form.isVeg}
              onChange={(e) => setForm({ ...form, isVeg: e.target.checked })}
              className="w-4 h-4 accent-[#EA580C]"
            />
            Veg
          </label>
          <button type="submit" className="btn-3d-primary flex-1 text-xs h-11">
            <Plus className="w-4 h-4" />
            Add Meal
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div key={item.id} className="group card-3d-interactive p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-stone-200/90 bg-stone-100">
                  <img
                    src={getMealImage(item.name)}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-3.5 h-3.5 rounded-sm border-2 flex items-center justify-center shrink-0 ${
                        item.veg ? 'border-emerald-600' : 'border-rose-600'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${item.veg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                    </span>
                    <span className="text-title-2 truncate">{item.name}</span>
                  </div>
                  <div className="font-display font-bold text-sm text-[#EA580C]">
                    ₹{(item.pricePaise / 100).toFixed(2)}
                  </div>
                </div>
              </div>
              <button
                onClick={() => toggleAvailability(item)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition shrink-0 ${
                  item.available
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-white text-zinc-700 border-stone-200 hover:bg-stone-50'
                }`}
              >
                {item.available ? 'Available' : 'Paused'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
