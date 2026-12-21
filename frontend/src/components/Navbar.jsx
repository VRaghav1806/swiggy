import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  CalendarClock,
  CalendarDays,
  ChefHat,
  Download,
  ListChecks,
  LogOut,
  QrCode,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function getNavItemsForRole(role) {
  switch (role) {
    case 'STUDENT':
      return [
        { to: '/student/meal-plan', label: 'Meal Plan', icon: CalendarDays },
        { to: '/student/monthly-bill', label: 'Monthly Bill', icon: Receipt },
        { to: '/student/slots', label: 'Break Slots', icon: CalendarClock },
        { to: '/student/orders', label: 'Orders', icon: ShoppingBag },
      ];
    case 'RESTAURANT_OWNER':
      return [
        { to: '/restaurant/dashboard', label: 'Kitchen Slots', icon: ChefHat },
        { to: '/restaurant/menu', label: 'Break Menu', icon: UtensilsCrossed },
      ];
    case 'PICKUP_STAFF':
      return [
        { to: '/pickup/queue', label: 'Counter Queue', icon: ListChecks },
        { to: '/pickup/scan', label: 'QR Scanner', icon: QrCode },
      ];
    case 'CAMPUS_ADMIN':
      return [{ to: '/campus-admin', label: 'Campus Hub', icon: Building2 }];
    case 'SWIGGY_ADMIN':
      return [
        { to: '/swiggy-admin', label: 'Operations', icon: ShieldCheck },
        { to: '/swiggy-admin/metrics', label: 'Pilot Metrics', icon: BarChart3 },
      ];
    default:
      return [];
  }
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [installPrompt, setInstallPrompt] = useState(null);
  const isDemo = localStorage.getItem('breaksure_demo_mode') === 'true';

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const items = user ? getNavItemsForRole(user.role) : [];

  return (
    <>
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.08)]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FC8019] to-[#EA580C] text-white flex items-center justify-center shadow-[0_6px_14px_-3px_rgba(252,128,25,0.5)] border-b-2 border-orange-800/50 group-hover:scale-105 transition-transform">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <div className="font-extrabold text-base tracking-tight text-slate-900">
                  Swiggy <span className="text-swiggy-orange">BreakSure</span>
                </div>
                <div className="text-[11px] font-medium text-slate-500 hidden sm:block">
                  Campus Meal Tie-Up &amp; QR Pickup
                </div>
              </div>
            </Link>

            {isDemo && user && (
              <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                Offline Demo
              </span>
            )}
          </div>

          {/* Desktop Navigation Pills */}
          {user && (
            <nav className="hidden md:flex items-center gap-1.5 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/70">
              {items.map((item) => {
                const Icon = item.icon;
                const active = location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      active
                        ? 'bg-white text-swiggy-orange shadow-[0_3px_10px_-2px_rgba(15,23,42,0.12)]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}

          <div className="flex items-center gap-2.5">
            {installPrompt && (
              <button
                onClick={handleInstall}
                className="btn-3d-primary text-xs py-1.5 px-3"
                title="Install BreakSure as an App"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Install App</span>
              </button>
            )}

            {user && (
              <>
                <div className="hidden lg:flex flex-col text-right leading-tight pr-1">
                  <span className="text-xs font-bold text-slate-800">{user.fullName}</span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {user.campusName ? `${user.campusName} • ` : ''}
                    {user.role.replaceAll('_', ' ')}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="btn-3d-outline text-xs py-2 px-3 text-slate-700 hover:text-rose-600"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Native-App Bottom Tab Bar */}
      {user && items.length > 0 && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200 shadow-[0_-8px_24px_-6px_rgba(15,23,42,0.12)] pb-safe">
          <div className="flex items-center justify-around px-2 pt-2">
            {items.map((item) => {
              const Icon = item.icon;
              const active = location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl min-w-[64px] transition-all ${
                    active ? 'text-swiggy-orange' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <div
                    className={`p-1.5 rounded-xl transition-all ${
                      active ? 'bg-orange-50 shadow-inner' : ''
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold tracking-tight">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
