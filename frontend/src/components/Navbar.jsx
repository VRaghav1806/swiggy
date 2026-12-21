import { Link, useNavigate } from 'react-router-dom';
import { LogOut, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = () => {
    if (!user) return [];
    switch (user.role) {
      case 'STUDENT':
        return [
          { to: '/student/meal-plan', label: 'Daily Meal Plan' },
          { to: '/student/monthly-bill', label: 'Monthly Bill' },
          { to: '/student/slots', label: 'One-Off Slots' },
          { to: '/student/orders', label: 'My Orders' },
        ];
      case 'RESTAURANT_OWNER':
        return [
          { to: '/restaurant/dashboard', label: 'Slots & Prep' },
          { to: '/restaurant/menu', label: 'Break Menu' },
        ];
      case 'PICKUP_STAFF':
        return [
          { to: '/pickup/queue', label: 'Order Queue' },
          { to: '/pickup/scan', label: 'QR Scanner' },
        ];
      case 'CAMPUS_ADMIN':
        return [{ to: '/campus-admin', label: 'Campus Console' }];
      case 'SWIGGY_ADMIN':
        return [
          { to: '/swiggy-admin', label: 'Operations' },
          { to: '/swiggy-admin/metrics', label: 'Pilot Metrics' },
        ];
      default:
        return [];
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="bg-swiggy-orange text-white p-1.5 rounded-lg">
            <UtensilsCrossed className="w-4 h-4" />
          </span>
          <span>Swiggy BreakSure</span>
        </Link>

        {user && (
          <div className="flex items-center gap-4">
            <nav className="flex items-center gap-3 text-sm font-medium">
              {navLinks().map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  className="text-slate-600 hover:text-swiggy-orange transition-colors"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="hidden sm:flex flex-col text-right text-xs leading-tight">
              <span className="font-semibold text-slate-800">{user.fullName}</span>
              <span className="text-slate-500">{user.role.replace('_', ' ')}</span>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-red-600 border border-slate-200 rounded-md px-2.5 py-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

