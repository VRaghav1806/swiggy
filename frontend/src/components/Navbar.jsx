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

function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'U'
  );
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
      <header className="bg-white/95 backdrop-blur-md border-b border-stone-200/90 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-lg bg-[#EA580C] text-white flex items-center justify-center shadow-[0_1px_2px_rgba(234,88,12,0.28)] group-hover:bg-[#DC4E09] transition-colors">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <span className="font-display font-bold text-[15px] tracking-tight text-zinc-900">
                Swiggy <span className="text-[#EA580C]">BreakSure</span>
              </span>
            </Link>

            {isDemo && user && (
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-orange-50 text-[#C2410C] border border-orange-200/80">
                Demo Mode
              </span>
            )}
          </div>

          {user && (
            <nav className="hidden md:flex items-center gap-1">
              {items.map((item) => {
                const Icon = item.icon;
                const active = location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                      active
                        ? 'bg-orange-50 text-[#EA580C] font-semibold'
                        : 'text-zinc-600 hover:text-zinc-900 hover:bg-stone-100/80'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}

          <div className="flex items-center gap-2.5">
            {installPrompt && (
              <button onClick={handleInstall} className="btn-3d-outline text-xs py-1.5 px-3">
                <Download className="w-3.5 h-3.5 text-[#EA580C]" />
                <span className="hidden sm:inline">Install</span>
              </button>
            )}

            {user && (
              <>
                <div className="hidden lg:flex items-center gap-2.5 pr-2 border-r border-stone-200">
                  <div className="w-8 h-8 rounded-full bg-orange-50 border border-orange-200/80 text-[#EA580C] text-xs font-semibold flex items-center justify-center">
                    {getInitials(user.fullName)}
                  </div>
                  <div className="flex flex-col leading-tight">
                    <span className="text-xs font-semibold text-zinc-900">{user.fullName}</span>
                    <span className="text-[11px] text-zinc-500">
                      {user.campusName || user.role.replaceAll('_', ' ')}
                    </span>
                  </div>
                </div>
                <button onClick={handleLogout} className="btn-3d-outline text-xs py-1.5 px-3">
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {user && items.length > 0 && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 pb-safe">
          <div className="flex items-center justify-around px-2 pt-1.5">
            {items.map((item) => {
              const Icon = item.icon;
              const active = location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-lg min-w-[64px] transition-colors ${
                    active ? 'text-[#EA580C]' : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
