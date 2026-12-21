import { useEffect, useState } from 'react';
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
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <h1 className="text-xl font-bold text-slate-900">Break Menu Management</h1>
      <ErrorBanner message={error} onRetry={load} />

      <form onSubmit={handleCreate} className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Meal Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            placeholder="Paneer Roll"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            placeholder="Quick takeaway wrap"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Price (₹)</label>
          <input
            type="number"
            required
            min="10"
            value={form.priceRupees}
            onChange={(e) => setForm({ ...form, priceRupees: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            placeholder="99"
          />
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.isVeg}
              onChange={(e) => setForm({ ...form, isVeg: e.target.checked })}
            />
            Veg
          </label>
          <button type="submit" className="flex-1 bg-swiggy-orange text-white font-semibold py-2 px-3 rounded-lg text-sm">
            Add Item
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
          {items.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between">
              <div>
                <div className="font-semibold text-sm text-slate-900">
                  {item.name} ({item.veg ? 'Veg' : 'Non-Veg'})
                </div>
                <div className="text-xs text-slate-500">{item.description}</div>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-sm">₹{(item.pricePaise / 100).toFixed(2)}</span>
                <button
                  onClick={() => toggleAvailability(item)}
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    item.available ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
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

