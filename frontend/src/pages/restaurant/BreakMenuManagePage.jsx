import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { restaurantApi } from '../../api/endpoints';
import { ErrorBanner, LoadingSpinner } from '../../components/UiStates';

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
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      <div className="card-3d p-5">
        <h1 className="text-title-1">Break Menu</h1>
      </div>

      <ErrorBanner message={error} onRetry={load} />

      <form onSubmit={handleCreate} className="card-3d p-5 grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
        <div className="sm:col-span-4">
          <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1">Meal Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-3d"
            placeholder="Paneer Roll"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1">Tag</label>
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-3d"
            placeholder="Quick Pack"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1">Price (₹)</label>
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
          <label className="flex items-center gap-1.5 text-xs font-heading font-bold text-[#7C2D12]">
            <input
              type="checkbox"
              checked={form.isVeg}
              onChange={(e) => setForm({ ...form, isVeg: e.target.checked })}
              className="w-4 h-4 accent-[#EA580C]"
            />
            Veg
          </label>
          <button type="submit" className="btn-3d-primary flex-1 text-xs py-2.5">
            <Plus className="w-4 h-4" />
            Add Meal
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {items.map((item) => (
            <div key={item.id} className="card-3d p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-3.5 h-3.5 rounded-sm border-2 flex items-center justify-center shrink-0 ${
                    item.veg ? 'border-emerald-600' : 'border-rose-600'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${item.veg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                </span>
                <span className="text-title-2">{item.name}</span>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span className="font-display font-extrabold text-base text-[#EA580C]">
                  ₹{(item.pricePaise / 100).toFixed(2)}
                </span>
                <button
                  onClick={() => toggleAvailability(item)}
                  className={`text-xs font-heading font-bold px-3.5 py-1.5 rounded-xl border-b-2 transition ${
                    item.available
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      : 'bg-orange-100 text-[#9A3412] border-orange-300'
                  }`}
                >
                  {item.available ? 'Available' : 'Paused'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
