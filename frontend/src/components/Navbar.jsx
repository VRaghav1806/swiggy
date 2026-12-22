import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  CalendarClock,
  CalendarDays,
  ChefHat,
  Clock,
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
import { getCampusImage } from '../utils/mealMedia';
import BrandMark from './BrandMark';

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

const LIVE_LOGOS = [
  { src: '/media/logos/iitb.png', alt: 'IIT Bombay' },
  { src: '/media/logos/iitm.png', alt: 'IIT Madras' },
  { src: '/media/logos/vit.png', alt: 'VIT Vellore' },
  { src: '/media/logos/bits.png', alt: 'BITS Pilani' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [installPrompt, setInstallPrompt] = useState(null);
  const [clockLabel, setClockLabel] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
  const isDemo = localStorage.getItem('breaksure_demo_mode') === 'true';
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setClockLabel(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 30000);
    return () => clearInterval(timer);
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
        <div
          className={`${
            isAuthPage ? 'w-full px-4 sm:px-6 lg:px-10' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'
          } h-16 flex items-center justify-between gap-4`}
        >
          {/* Left Brand Lockup */}
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/" className="flex items-center gap-2.5 group">
              <BrandMark className="w-9 h-9 rounded-lg shadow-[0_2px_8px_-2px_rgba(234,88,12,0.35)] transition-transform duration-200 group-hover:scale-105" />
              <div className="flex flex-col leading-none">
                <span className="font-display font-bold text-[15px] tracking-tight text-zinc-900">
                  Swiggy <span className="text-[#EA580C]">BreakSure</span>
                </span>
                <span className="text-[10px] font-medium text-zinc-500 mt-0.5 tracking-wide">
                  Campus Dining
                </span>
              </div>
            </Link>

            {isDemo && user && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-orange-50 text-[#C2410C] border border-orange-200/80">
                <span className="w-1.5 h-1.5 rounded-full bg-[#EA580C]" />
                Demo Mode
              </span>
            )}
          </div>

          {/* Center Area: Segmented Nav (Logged In) OR Live Campus Trust Bar (Logged Out) */}
          {user ? (
            <nav className="hidden md:flex items-center gap-1 bg-[#FAF8F5] p-1 rounded-xl border border-stone-200/90">
              {items.map((item) => {
                const Icon = item.icon;
                const active = location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] transition-all duration-150 ${
                      active
                        ? 'bg-white text-[#EA580C] font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.06)] border border-stone-200/80'
                        : 'text-zinc-600 hover:text-zinc-900 font-medium border border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          ) : (
            <div className="hidden lg:flex items-center gap-4 px-3.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-stone-200/80">
              <div className="flex items-center gap-2">
                <div className="flex items-center -space-x-1.5">
                  {LIVE_LOGOS.map((logo) => (
                    <img
                      key={logo.alt}
                      src={logo.src}
                      alt={logo.alt}
                      title={logo.alt}
                      className="w-5 h-5 rounded-full bg-white p-0.5 ring-2 ring-[#FAF8F5] object-contain"
                    />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  4 Campuses Live
                </span>
              </div>
              <span className="h-3.5 w-px bg-stone-300/80" aria-hidden="true" />
              <div className="flex items-center gap-3 text-xs font-medium text-zinc-600">
                <span className="inline-flex items-center gap-1.5">
                  <QrCode className="w-3.5 h-3.5 text-[#EA580C]" />
                  10s QR Pickup
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Receipt className="w-3.5 h-3.5 text-[#EA580C]" />
                  ₹0 on Skips
                </span>
              </div>
            </div>
          )}

          {/* Right Action Area */}
          <div className="flex items-center gap-2.5 shrink-0">
            {installPrompt && (
              <button onClick={handleInstall} className="btn-3d-outline text-xs py-1.5 px-3">
                <Download className="w-3.5 h-3.5 text-[#EA580C]" />
                <span className="hidden sm:inline">Install</span>
              </button>
            )}

            {user ? (
              <>
                <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#FAF8F5] border border-stone-200/80 font-mono text-xs font-medium text-zinc-700">
                  <Clock className="w-3.5 h-3.5 text-[#EA580C]" />
                  {clockLabel}
                </span>

                <div className="hidden lg:flex items-center gap-2.5 pr-2.5 border-r border-stone-200">
                  {user.campusName ? (
                    <div className="w-7 h-7 rounded-lg bg-white p-1 border border-stone-200/90 flex items-center justify-center shrink-0">
                      <img
                        src={getCampusImage(user.campusName)}
                        alt={user.campusName}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-orange-50 border border-orange-200/80 text-[#EA580C] text-[11px] font-semibold flex items-center justify-center shrink-0">
                      {getInitials(user.fullName)}
                    </div>
                  )}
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
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className={
                    location.pathname === '/login'
                      ? 'text-xs font-semibold text-zinc-900 px-3 py-1.5 rounded-lg bg-stone-100'
                      : 'btn-3d-outline text-xs py-1.5 px-3'
                  }
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className={
                    location.pathname === '/register'
                      ? 'text-xs font-semibold text-[#EA580C] px-3 py-1.5 rounded-lg bg-orange-50 border border-orange-200/80'
                      : 'btn-3d-primary text-xs py-1.5 px-3'
                  }
                >
                  Student Sign Up
                </Link>
              </div>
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
                  className={`relative flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-lg min-w-[64px] transition-colors ${
                    active ? 'text-[#EA580C]' : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {active && (
                    <span className="absolute -top-1.5 w-6 h-0.5 rounded-full bg-[#EA580C]" />
                  )}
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
