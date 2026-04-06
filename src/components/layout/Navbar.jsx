import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  CalendarDays,
  ChevronDown,
  Home,
  LogOut,
  Menu,
  Radio,
  Shield,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Store,
  Ticket,
  Trophy,
  User,
  X
} from 'lucide-react';
import Button from '../ui/Button';
import BrandLogo from '../ui/BrandLogo';
import { getCartCount, SHOP_CART_UPDATED_EVENT } from '../../lib/shopState';
import { refreshCartCount } from '../../lib/shopClient';
import { ORGANIZER_NAV_ITEMS } from '../../data/organizerNav';

const publicNavConfig = [
  { id: 'home', icon: Home, key: 'home' },
  { id: 'events', icon: CalendarDays, key: 'events' },
  { id: 'contests', icon: Trophy, key: 'contests' },
  { id: 'jerseys', icon: Shirt, key: 'jerseys' },
  { id: 'lives', icon: Radio, key: 'lives' },
  { id: 'shop', icon: Store, key: 'shop' }
];

const organizerNavIconById = {
  dashboard: Home,
  events: CalendarDays,
  tickets: Ticket,
  lives: Radio,
  contests: Trophy
};

const organizerNavConfig = ORGANIZER_NAV_ITEMS.map((item) => ({
  id: item.id,
  icon: organizerNavIconById[item.id] || Home,
  label: item.title
}));

const baseProfileMenuItems = [
  { id: 'profile', label: 'Mon profil', icon: User, path: '/profile' },
  { id: 'tickets', label: 'Mes billets', icon: Ticket, path: '/tickets' },
  { id: 'orders', label: 'Mes commandes', icon: ShoppingBag, path: '/orders' }
];

function getInitials(name) {
  return (name || 'UE')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export default function Navbar({
  navText,
  brand,
  activeItem,
  onActiveItemChange,
  navMode = 'public',
  isAuthenticated = false,
  userName = 'Utilisateur',
  onLoginClick,
  onSignupClick,
  onLogout,
  onProfileNavigate,
  spaceFlags = { organizer: false, seller: false, admin: false }
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [cartCount, setCartCount] = useState(() => getCartCount());
  const profileMenuRef = useRef(null);
  const loginLabel = 'Connexion';
  const navItems = navMode === 'organizer' ? organizerNavConfig : publicNavConfig;

  const userInitials = useMemo(() => getInitials(userName), [userName]);
  const profileMenuItems = useMemo(() => {
    const items = [...baseProfileMenuItems];

    if (spaceFlags.organizer) {
      items.push({
        id: 'organizer-space',
        label: 'Espace organisateur',
        icon: Building2,
        path: '/organizer-space'
      });
    }

    if (spaceFlags.seller) {
      items.push({
        id: 'seller-space',
        label: 'Espace vendeur',
        icon: Store,
        path: '/seller-space'
      });
    }

    if (spaceFlags.admin) {
      items.push({
        id: 'admin-space',
        label: 'Espace admin',
        icon: Shield,
        path: '/admin-space'
      });
    }

    return items;
  }, [spaceFlags.admin, spaceFlags.organizer, spaceFlags.seller]);

  useEffect(() => {
    if (!profileOpen) {
      return undefined;
    }

    const closeOnOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.removeEventListener('mousedown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [profileOpen]);

  useEffect(() => {
    let active = true;

    const syncCartCount = () => {
      setCartCount(getCartCount());
    };

    async function syncFromBackend() {
      if (!isAuthenticated) {
        if (active) {
          setCartCount(0);
        }
        return;
      }

      const nextCount = await refreshCartCount();

      if (active) {
        setCartCount(nextCount);
      }
    }

    syncCartCount();
    void syncFromBackend();

    window.addEventListener('storage', syncCartCount);
    window.addEventListener(SHOP_CART_UPDATED_EVENT, syncCartCount);

    return () => {
      active = false;
      window.removeEventListener('storage', syncCartCount);
      window.removeEventListener(SHOP_CART_UPDATED_EVENT, syncCartCount);
    };
  }, [isAuthenticated]);

  const handleItemClick = (id) => {
    onActiveItemChange(id);
    setMobileOpen(false);
    setProfileOpen(false);
  };

  const handleSignupClick = () => {
    setMobileOpen(false);
    setProfileOpen(false);

    if (onSignupClick) {
      onSignupClick();
      return;
    }

    window.location.href = '/register';
  };

  const handleLoginClick = () => {
    setMobileOpen(false);
    setProfileOpen(false);

    if (onLoginClick) {
      onLoginClick();
      return;
    }

    window.location.href = '/login';
  };

  const handleProfileItemClick = (path) => {
    setProfileOpen(false);
    setMobileOpen(false);

    if (onProfileNavigate) {
      onProfileNavigate(path);
      return;
    }

    window.location.href = path;
  };

  const handleLogoutClick = () => {
    setProfileOpen(false);
    setMobileOpen(false);

    if (onLogout) {
      onLogout();
      return;
    }

    window.location.href = '/';
  };

  const handleCartClick = () => {
    setMobileOpen(false);
    setProfileOpen(false);
    window.location.href = '/shop-checkout';
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-red-100 border-t-2 border-t-red-600 bg-white/95 backdrop-blur-xl">
      <div className="section-wrapper">
        <nav className="flex h-20 items-center justify-between gap-4" aria-label="Navigation principale">
          <BrandLogo brand={brand} size="sm" onClick={() => handleItemClick('home')} />

          <ul className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeItem === item.id;
              const label = item.label || navText?.[item.key] || item.id;

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleItemClick(item.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold tracking-wide transition ${
                      active
                        ? 'bg-red-50 text-red-700'
                        : 'text-slate-600 hover:bg-red-50 hover:text-red-700'
                    }`}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {label}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="hidden items-center gap-2 lg:flex">
            <button
              type="button"
              onClick={handleCartClick}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 bg-white text-slate-700 transition hover:border-red-400 hover:text-red-700"
              aria-label="Panier"
            >
              <ShoppingCart className="h-4.5 w-4.5" />
              {cartCount > 0 ? (
                <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              ) : null}
            </button>
            {isAuthenticated ? (
              <div className="relative" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((previous) => !previous)}
                  className="inline-flex max-w-[220px] min-w-0 items-center gap-2 rounded-xl border border-red-200 bg-white px-2.5 py-1.5 text-slate-700 transition hover:border-red-400 hover:bg-red-50"
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">
                    {userInitials}
                  </span>
                  <span className="hidden min-w-0 max-w-[120px] truncate text-sm font-semibold xl:block">{userName}</span>
                  <ChevronDown className={`h-4 w-4 transition ${profileOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileOpen ? (
                  <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-red-100 bg-white p-2 shadow-soft">
                    {profileMenuItems.map((item) => {
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleProfileItemClick(item.path)}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-red-50 hover:text-red-700"
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                          {item.label}
                        </button>
                      );
                    })}

                    <div className="my-1 border-t border-red-100" />

                    <button
                      type="button"
                      onClick={handleLogoutClick}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Deconnexion
                    </button>
                  </div>
                ) : null}
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleLoginClick}
                  className="px-2 text-sm font-semibold text-slate-700 transition hover:text-red-700"
                >
                  {loginLabel}
                </button>
                <Button
                  size="sm"
                  onClick={handleSignupClick}
                  className="bg-red-600 hover:bg-red-700 focus-visible:ring-red-300"
                >
                  {navText.signup}
                </Button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 bg-white text-slate-700"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        <div
          className={`overflow-hidden transition-all duration-300 lg:hidden ${mobileOpen ? 'max-h-[520px] pb-4' : 'max-h-0'}`}
        >
          <div className="space-y-3 rounded-2xl border border-red-100 bg-white p-4 shadow-soft">
            <ul className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeItem === item.id;
                const label = item.label || navText?.[item.key] || item.id;

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleItemClick(item.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                        active
                          ? 'bg-red-50 text-red-700'
                          : 'text-slate-700 hover:bg-red-50 hover:text-red-700'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center justify-end gap-3 border-t border-red-100 pt-3">
              <button
                type="button"
                onClick={handleCartClick}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 bg-white text-slate-700"
                aria-label="Panier"
              >
                <ShoppingCart className="h-4.5 w-4.5" />
                {cartCount > 0 ? (
                  <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                ) : null}
              </button>
            </div>

            {isAuthenticated ? (
              <div className="space-y-2 rounded-xl border border-red-100 bg-white p-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">
                    {userInitials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{userName}</p>
                    <p className="text-xs text-slate-500">
                      Compte <span className="text-red-600 font-semibold italic">Even</span>
                      <span className="text-slate-900 font-semibold italic">flow</span>
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  {profileMenuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleProfileItemClick(item.path)}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-red-50 hover:text-red-700"
                      >
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handleLogoutClick}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Deconnexion
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" size="sm" onClick={handleLoginClick}>
                  {loginLabel}
                </Button>
                <Button
                  size="sm"
                  onClick={handleSignupClick}
                  className="bg-red-600 hover:bg-red-700 focus-visible:ring-red-300"
                >
                  {navText.signup}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
