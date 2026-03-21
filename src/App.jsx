import { useEffect, useState } from 'react';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import EventsPage from './pages/EventsPage';
import ContestsPage from './pages/ContestsPage';
import JerseysPage from './pages/JerseysPage';
import LivesPage from './pages/LivesPage';
import ShopPage from './pages/ShopPage';
import ShopCheckoutPage from './pages/ShopCheckoutPage';
import ShopProductDetailsPage from './pages/ShopProductDetailsPage';
import EventDetailsPage from './pages/EventDetailsPage';
import CheckoutPage from './pages/CheckoutPage';
import PaymentPage from './pages/PaymentPage';
import ContestDetailsPage from './pages/ContestDetailsPage';
import CandidateDetailsPage from './pages/CandidateDetailsPage';
import JerseyDetailsPage from './pages/JerseyDetailsPage';
import OrdersPage from './pages/OrdersPage';
import ProfileDashboardPage from './pages/ProfileDashboardPage';
import OrganizerSpacePage from './pages/OrganizerSpacePage';
import SellerSpacePage from './pages/SellerSpacePage';
import AdminSpacePage from './pages/AdminSpacePage';
import TicketsPage from './pages/TicketsPage';
import { translations } from './data/translations';
import useTheme from './hooks/useTheme';
import { authApi } from './lib/apiClient';
import {
  clearSession,
  getAccessToken,
  getDisplayNameFromUser,
  getStoredRoles,
  getStoredUser,
  getRefreshToken,
  updateSessionUser
} from './lib/session';
import { setCartCount } from './lib/shopState';
import { refreshCartCount } from './lib/shopClient';

const BRAND_NAME = 'Evenflow';

const protectedPathByNavItem = {
  home: '/',
  events: '/events',
  contests: '/contests',
  jerseys: '/jerseys',
  lives: '/lives',
  shop: '/shop'
};

const organizerPathByNavItem = {
  home: '/',
  dashboard: '/organizer-space/dashboard',
  events: '/organizer-space/events',
  tickets: '/organizer-space/tickets',
  lives: '/organizer-space/lives',
  contests: '/organizer-space/contests'
};

const organizerNavItemByPath = {
  '/organizer-space': 'dashboard',
  '/organizer-space/dashboard': 'dashboard',
  '/organizer-space/events': 'events',
  '/organizer-space/tickets': 'tickets',
  '/organizer-space/lives': 'lives',
  '/organizer-space/contests': 'contests'
};

const protectedStandalonePaths = [
  '/checkout',
  '/payment',
  '/shop-product',
  '/shop-checkout',
  '/contest-details',
  '/candidate-details',
  '/jersey-details',
  '/orders',
  '/profile',
  '/tickets',
  '/organizer-space',
  '/seller-space',
  '/admin-space'
];

const navItemByProtectedPath = {
  '/': 'home',
  '/events': 'events',
  '/event-details': 'events',
  '/checkout': 'events',
  '/payment': 'shop',
  '/contests': 'contests',
  '/contest-details': 'contests',
  '/candidate-details': 'contests',
  '/jerseys': 'jerseys',
  '/jersey-details': 'jerseys',
  '/lives': 'lives',
  '/shop': 'shop',
  '/shop-product': 'shop',
  '/shop-checkout': 'shop',
  '/organizer-space': 'events',
  '/seller-space': 'shop',
  '/admin-space': 'home'
};

const navSectionMap = {
  home: 'hero',
  events: 'featured-events',
  contests: 'contests',
  jerseys: 'shop',
  lives: 'how-it-works',
  shop: 'shop'
};

export default function App() {
  const language = 'fr';
  const [activeNavItem, setActiveNavItem] = useState('home');
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getAccessToken()));
  const [userName, setUserName] = useState(() => getDisplayNameFromUser(getStoredUser()));
  const [userRoles, setUserRoles] = useState(() => getStoredRoles());
  const [authHydrated, setAuthHydrated] = useState(false);
  useTheme();
  const currentPath = window.location.pathname.replace(/\/$/, '') || '/';
  const isTicketsPath = currentPath === '/tickets' || currentPath.startsWith('/tickets/');
  const isOrganizerSpacePath = currentPath === '/organizer-space' || currentPath.startsWith('/organizer-space/');

  const t = translations.fr;
  const isAdmin = userRoles.includes('admin');
  const isOrganizer = isAdmin || userRoles.includes('organizer');
  const isSeller = isAdmin || userRoles.includes('seller');

  const scrollToSection = (sectionId, smooth = true) => {
    const target = document.getElementById(sectionId);

    if (!target) {
      return;
    }

    const offset = 88;
    const y = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
  };

  const handleNavItemChange = (itemId) => {
    setActiveNavItem(itemId);

    if (isAuthenticated && isOrganizerSpacePath) {
      const targetPath = organizerPathByNavItem[itemId] || organizerPathByNavItem.dashboard;

      if (currentPath !== targetPath) {
        window.location.href = targetPath;
      }

      return;
    }

    if (isAuthenticated) {
      const targetPath = protectedPathByNavItem[itemId] || '/';

      if (currentPath !== targetPath) {
        window.location.href = targetPath;
      }

      return;
    }

    const sectionId = navSectionMap[itemId];

    if (!sectionId) {
      return;
    }

    if (currentPath !== '/') {
      window.location.href = `/#${sectionId}`;
      return;
    }

    scrollToSection(sectionId, true);
  };

  const handleLoginNavigate = () => {
    if (currentPath !== '/login') {
      window.location.href = '/login';
    }
  };

  const handleSignupNavigate = () => {
    if (currentPath !== '/register') {
      window.location.href = '/register';
    }
  };

  const handleAuthSuccess = (nextUserName = 'Aminata Doe', redirectPath = '/events') => {
    const normalizedName = nextUserName.trim() || 'Aminata Doe';

    setIsAuthenticated(true);
    setUserName(normalizedName);
    window.location.href = redirectPath;
  };

  const handleLogout = async () => {
    const refreshToken = getRefreshToken();

    try {
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch {
      // The session is cleared locally regardless of backend logout result.
    }

    clearSession();
    setCartCount(0);
    setIsAuthenticated(false);
    setUserName('Utilisateur');
    setUserRoles([]);
    window.location.href = '/';
  };

  const handleProfileNavigate = (path) => {
    window.location.href = path;
  };

  useEffect(() => {
    if (isAuthenticated || currentPath !== '/' || !window.location.hash) {
      return;
    }

    const sectionId = window.location.hash.replace('#', '');
    const timer = window.setTimeout(() => scrollToSection(sectionId, false), 0);

    return () => window.clearTimeout(timer);
  }, [currentPath, isAuthenticated]);

  useEffect(() => {
    let active = true;

    async function hydrateAuth() {
      const token = getAccessToken();

      if (!token) {
        if (active) {
          setUserRoles([]);
          setAuthHydrated(true);
        }
        return;
      }

      try {
        const me = await authApi.me();
        updateSessionUser(me);

        if (!active) {
          return;
        }

        setUserName(getDisplayNameFromUser(me));
        setUserRoles(Array.isArray(me.roles) ? me.roles : []);
        setIsAuthenticated(true);
        await refreshCartCount();
      } catch {
        clearSession();
        setCartCount(0);

        if (!active) {
          return;
        }

        setIsAuthenticated(false);
        setUserName('Utilisateur');
        setUserRoles([]);
      } finally {
        if (active) {
          setAuthHydrated(true);
        }
      }
    }

    void hydrateAuth();

    return () => {
      active = false;
    };
  }, []);

  if (!authHydrated) {
    return (
      <div className="app-shell">
        <div className="flex h-screen w-full items-center justify-center bg-white px-4 text-center">
          <div>
            <p className="text-sm font-semibold text-slate-900">Chargement de la session...</p>
            <p className="mt-1 text-xs text-slate-600">Veuillez patienter quelques secondes.</p>
          </div>
        </div>
      </div>
    );
  }

  let pageContent;

  if (currentPath === '/register') {
    pageContent = <RegisterPage onRegisterSuccess={handleAuthSuccess} />;
  } else if (currentPath === '/login') {
    pageContent = <LoginPage onLoginSuccess={handleAuthSuccess} />;
  } else if (isAuthenticated && currentPath === '/events') {
    pageContent = <EventsPage />;
  } else if (isAuthenticated && currentPath === '/contests') {
    pageContent = <ContestsPage />;
  } else if (isAuthenticated && currentPath === '/jerseys') {
    pageContent = <JerseysPage />;
  } else if (isAuthenticated && currentPath === '/lives') {
    pageContent = <LivesPage />;
  } else if (isAuthenticated && currentPath === '/shop') {
    pageContent = <ShopPage />;
  } else if (isAuthenticated && currentPath === '/shop-product') {
    pageContent = <ShopProductDetailsPage />;
  } else if (isAuthenticated && currentPath === '/shop-checkout') {
    pageContent = <ShopCheckoutPage />;
  } else if (currentPath === '/event-details') {
    pageContent = <EventDetailsPage />;
  } else if (isAuthenticated && currentPath === '/checkout') {
    pageContent = <CheckoutPage />;
  } else if (isAuthenticated && currentPath === '/payment') {
    pageContent = <PaymentPage />;
  } else if (isAuthenticated && currentPath === '/contest-details') {
    pageContent = <ContestDetailsPage />;
  } else if (isAuthenticated && currentPath === '/candidate-details') {
    pageContent = <CandidateDetailsPage />;
  } else if (isAuthenticated && currentPath === '/jersey-details') {
    pageContent = <JerseyDetailsPage />;
  } else if (isAuthenticated && currentPath === '/orders') {
    pageContent = <OrdersPage />;
  } else if (isAuthenticated && currentPath === '/profile') {
    pageContent = <ProfileDashboardPage />;
  } else if (isAuthenticated && isOrganizerSpacePath) {
    pageContent = <OrganizerSpacePage />;
  } else if (isAuthenticated && currentPath === '/seller-space') {
    pageContent = <SellerSpacePage />;
  } else if (isAuthenticated && currentPath === '/admin-space') {
    pageContent = <AdminSpacePage />;
  } else if (isAuthenticated && isTicketsPath) {
    pageContent = <TicketsPage />;
  } else if (
    !isAuthenticated &&
    ((Object.values(protectedPathByNavItem).includes(currentPath) && currentPath !== '/') ||
      protectedStandalonePaths.includes(currentPath) ||
        isOrganizerSpacePath ||
      isTicketsPath)
  ) {
    pageContent = <LoginPage onLoginSuccess={handleAuthSuccess} />;
  } else {
    pageContent = <HomePage language={language} t={t} brand={BRAND_NAME} />;
  }

  const resolvedActiveNavItem =
    isAuthenticated && isOrganizerSpacePath
      ? organizerNavItemByPath[currentPath] || 'dashboard'
      : isAuthenticated && navItemByProtectedPath[currentPath]
        ? navItemByProtectedPath[currentPath]
        : activeNavItem;

  const showGlobalNavbar = true;
  const showGlobalFooter = currentPath !== '/' && !isOrganizerSpacePath;

  return (
    <div className="app-shell">
      {showGlobalNavbar ? (
        <>
          <Navbar
            navText={t.nav}
            brand={BRAND_NAME}
            activeItem={resolvedActiveNavItem}
            onActiveItemChange={handleNavItemChange}
            navMode={isAuthenticated && isOrganizerSpacePath ? 'organizer' : 'public'}
            isAuthenticated={isAuthenticated}
            userName={userName}
            spaceFlags={{
              organizer: isOrganizer,
              seller: isSeller,
              admin: isAdmin
            }}
            onLoginClick={handleLoginNavigate}
            onSignupClick={handleSignupNavigate}
            onLogout={handleLogout}
            onProfileNavigate={handleProfileNavigate}
          />

          <div className="h-20" aria-hidden="true" />
        </>
      ) : null}

      {pageContent}

      {showGlobalFooter ? <Footer t={t} brand={BRAND_NAME} /> : null}
    </div>
  );
}
