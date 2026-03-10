import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  Home,
  LogOut,
  Menu,
  Radio,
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
import ThemeToggle from '../ui/ThemeToggle';
import LanguageSwitch from '../ui/LanguageSwitch';
import { getCartCount, SHOP_CART_UPDATED_EVENT } from '../../data/shopFlow';

const navConfig = [
  { id: 'home', icon: Home, key: 'home' },
  { id: 'events', icon: CalendarDays, key: 'events' },
  { id: 'contests', icon: Trophy, key: 'contests' },
  { id: 'jerseys', icon: Shirt, key: 'jerseys' },
  { id: 'lives', icon: Radio, key: 'lives' },
  { id: 'shop', icon: Store, key: 'shop' }
];

const profileMenuItems = [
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
  language,
  onLanguageChange,
  theme,
  onThemeToggle,
  navText,
  brand,
  activeItem,
  onActiveItemChange,
  isAuthenticated = false,
  userName = 'Utilisateur',
  onLoginClick,
  onSignupClick,
  onLogout,
  onProfileNavigate
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [cartCount, setCartCount] = useState(() => getCartCount());
  const profileMenuRef = useRef(null);

  const userInitials = useMemo(() => getInitials(userName), [userName]);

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
    const syncCartCount = () => {
      setCartCount(getCartCount());
    };

    syncCartCount();

    window.addEventListener('storage', syncCartCount);
    window.addEventListener(SHOP_CART_UPDATED_EVENT, syncCartCount);

    return () => {
      window.removeEventListener('storage', syncCartCount);
      window.removeEventListener(SHOP_CART_UPDATED_EVENT, syncCartCount);
    };
  }, []);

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
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-slate-950/65 backdrop-blur-xl light:border-slate-200 light:bg-white/90">
      <div className="section-wrapper">
        <nav className="flex h-20 items-center justify-between gap-4" aria-label="Main navigation">
          <button
            type="button"
            onClick={() => handleItemClick('home')}
            className="notranslate inline-flex items-center gap-3"
            translate="no"
          >
            <span className="relative inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-500 via-cyan-400 to-violet-500 font-display text-lg font-bold text-white shadow-premium">
              X
            </span>
            <span className="text-lg font-bold tracking-tight text-white light:text-slate-900" translate="no">
              {brand}
            </span>
          </button>

          <ul className="hidden items-center gap-1 lg:flex">
            {navConfig.map((item) => {
              const Icon = item.icon;
              const active = activeItem === item.id;

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleItemClick(item.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold tracking-wide transition ${
                      active
                        ? 'bg-brand-500/20 text-brand-100 light:bg-brand-100 light:text-brand-700'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white light:text-slate-700 light:hover:bg-slate-100'
                    }`}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {navText[item.key]}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="hidden items-center gap-2 lg:flex">
            <ThemeToggle theme={theme} onToggle={onThemeToggle} />
            <button
              type="button"
              onClick={handleCartClick}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-brand-100 transition hover:border-brand-300/60 hover:text-white light:border-slate-300 light:bg-white light:text-slate-700"
              aria-label="Cart"
            >
              <ShoppingCart className="h-4.5 w-4.5" />
              {cartCount > 0 ? (
                <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-blue-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              ) : null}
            </button>
            <LanguageSwitch language={language} onChange={onLanguageChange} />
            {isAuthenticated ? (
              <div className="relative" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((previous) => !previous)}
                  className="inline-flex max-w-[220px] min-w-0 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-slate-100 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-white light:text-slate-700"
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/30 text-xs font-bold text-white light:bg-brand-100 light:text-brand-700">
                    {userInitials}
                  </span>
                  <span className="hidden min-w-0 max-w-[120px] truncate text-sm font-semibold xl:block">{userName}</span>
                  <ChevronDown className={`h-4 w-4 transition ${profileOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileOpen ? (
                  <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 p-2 shadow-premium backdrop-blur-lg light:border-slate-200 light:bg-white">
                    {profileMenuItems.map((item) => {
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleProfileItemClick(item.path)}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white light:text-slate-700 light:hover:bg-slate-100"
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                          {item.label}
                        </button>
                      );
                    })}

                    <div className="my-1 border-t border-white/10 light:border-slate-200" />

                    <button
                      type="button"
                      onClick={handleLogoutClick}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-200 transition hover:bg-rose-500/10 hover:text-rose-100 light:text-rose-700 light:hover:bg-rose-50"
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
                  className="px-2 text-sm font-semibold text-slate-200 transition hover:text-white light:text-slate-700 light:hover:text-slate-900"
                >
                  {navText.login}
                </button>
                <Button size="sm" onClick={handleSignupClick}>
                  {navText.signup}
                </Button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle theme={theme} onToggle={onThemeToggle} />
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-100 light:border-slate-300 light:bg-white light:text-slate-700"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        <div
          className={`overflow-hidden transition-all duration-300 lg:hidden ${mobileOpen ? 'max-h-[520px] pb-4' : 'max-h-0'}`}
        >
          <div className="glass-card space-y-3 p-4">
            <ul className="space-y-1">
              {navConfig.map((item) => {
                const Icon = item.icon;
                const active = activeItem === item.id;

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleItemClick(item.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                        active
                          ? 'bg-brand-500/20 text-brand-100 light:bg-brand-100 light:text-brand-700'
                          : 'text-slate-200 hover:bg-white/10 light:text-slate-700 light:hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {navText[item.key]}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3 light:border-slate-200">
              <LanguageSwitch language={language} onChange={onLanguageChange} />
              <button
                type="button"
                onClick={handleCartClick}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-brand-100 light:border-slate-300 light:bg-white light:text-slate-700"
                aria-label="Cart"
              >
                <ShoppingCart className="h-4.5 w-4.5" />
                {cartCount > 0 ? (
                  <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-blue-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                ) : null}
              </button>
            </div>

            {isAuthenticated ? (
              <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 light:border-slate-200 light:bg-slate-50">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/30 text-xs font-bold text-white light:bg-brand-100 light:text-brand-700">
                    {userInitials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white light:text-slate-900">{userName}</p>
                    <p className="text-xs text-slate-400 light:text-slate-500">Compte Evenflow</p>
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
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white light:text-slate-700 light:hover:bg-slate-100"
                      >
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handleLogoutClick}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-rose-200 transition hover:bg-rose-500/10 hover:text-rose-100 light:text-rose-700 light:hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Deconnexion
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" size="sm" onClick={handleLoginClick}>
                  {navText.login}
                </Button>
                <Button size="sm" onClick={handleSignupClick}>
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
