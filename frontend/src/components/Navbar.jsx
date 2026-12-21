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
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'U';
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
      <header className="bg-white/85 backdrop-blur-xl border-b border-orange-200/70 sticky top-0 z-40 shadow-[0_6px_28px_-12px_rgba(194,65,12,0.14)]">
        {/* Subtle brand gradient accent line */}
        <div className="h-[2.5px] w-full bg-gradient-to-r from-[#FC8019] via-[#EA580C] to-[#FB923C]" />

        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FC8019] to-[#EA580C] text-white flex items-center justify-center shadow-[0_8px_18px_-4px_rgba(234,88,12,0.48),inset_0_1px_0_rgba(255,255,255,0.3)] border-b-2 border-[#9A3412] group-hover:scale-105 group-hover:-rotate-3 transition-all duration-300 ease-out">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <div className="font-display font-extrabold text-base sm:text-lg tracking-tight text-[#7C2D12]">
                Swiggy <span className="text-[#EA580C]">BreakSure</span>
              </div>
            </Link>

            {isDemo && user && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-heading font-bold bg-[#FFF7ED] text-[#9A3412] border border-orange-200 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-[#EA580C] animate-pulse-soft" />
                Demo Mode
              </span>
            )}
          </div>

          {user && (
            <nav className="hidden md:flex items-center gap-1 bg-[#FFF7ED]/90 p-1.5 rounded-2xl border border-orange-200/80 shadow-[inset_0_1px_3px_rgba(194,65,12,0.06)]">
              {items.map((item) => {
                const Icon = item.icon;
                const active = location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-heading font-bold transition-all duration-200 ease-out ${
                      active
                        ? 'bg-gradient-to-b from-[#FC8019] to-[#EA580C] text-white shadow-[0_6px_14px_-4px_rgba(234,88,12,0.45),inset_0_1px_0_rgba(255,255,255,0.28)]'
                        : 'text-[#9A3412] hover:bg-orange-100/80 hover:text-[#7C2D12]'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 transition-transform duration-200 ${active ? 'scale-105' : ''}`} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}

          <div className="flex items-center gap-2.5">
            {installPrompt && (
              <button onClick={handleInstall} className="btn-3d-primary text-xs py-1.5 px-3">
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Install</span>
              </button>
            )}

            {user && (
              <>
                <div className="hidden lg:flex items-center gap-2.5 pl-2.5 pr-1 py-1 rounded-2xl bg-[#FFF7ED]/70 border border-orange-200/60">
                  <div className="flex flex-col text-right leading-tight">
                    <span className="text-xs font-heading font-bold text-[#7C2D12]">{user.fullName}</span>
                    <span className="text-[11px] font-medium text-[#9A3412]/80">
                      {user.campusName || user.role.replaceAll('_', ' ')}
                    </span>
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FC8019] to-[#EA580C] text-white text-xs font-heading font-extrabold flex items-center justify-center shadow-sm">
                    {getInitials(user.fullName)}
                  </div>
                </div>
                <button onClick={handleLogout} className="btn-3d-outline text-xs py-2 px-3">
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {user && items.length > 0 && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/90 backdrop-blur-xl border-t border-orange-200/80 shadow-[0_-10px_28px_-8px_rgba(194,65,12,0.14)] pb-safe">
          <div className="flex items-center justify-around px-2 pt-1.5">
            {items.map((item) => {
              const Icon = item.icon;
              const active = location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative flex flex-col items-center gap-1 px-2.5 py-1 rounded-xl min-w-[64px] transition-all duration-200 ${
                    active ? 'text-[#EA580C]' : 'text-[#7C4A2D] hover:text-[#9A3412]'
                  }`}
                >
                  {active && (
                    <span className="absolute -top-1.5 w-6 h-1 rounded-full bg-gradient-to-r from-[#FC8019] to-[#EA580C]" />
                  )}
                  <div
                    className={`p-1.5 rounded-xl transition-all duration-200 ${
                      active
                        ? 'bg-[#FFF7ED] border border-orange-200 shadow-sm scale-105'
                        : ''
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-heading font-bold tracking-tight">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
