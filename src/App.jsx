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
import { translations } from './data/translations';
import useTheme from './hooks/useTheme';

const BRAND_NAME = 'Evenflow';
const AUTH_STORAGE_KEY = 'evenflow-auth';
const USER_STORAGE_KEY = 'evenflow-user';

const protectedPathByNavItem = {
  home: '/',
  events: '/events',
  contests: '/contests',
  jerseys: '/jerseys',
  lives: '/lives',
  shop: '/shop'
};

const protectedStandalonePaths = [
  '/event-details',
  '/checkout',
  '/payment',
  '/shop-product',
  '/shop-checkout',
  '/contest-details',
  '/candidate-details',
  '/jersey-details'
];

const navItemByProtectedPath = {
  '/': 'home',
  '/events': 'events',
  '/event-details': 'events',
  '/checkout': 'events',
  '/payment': 'events',
  '/contests': 'contests',
  '/contest-details': 'contests',
  '/candidate-details': 'contests',
  '/jerseys': 'jerseys',
  '/jersey-details': 'jerseys',
  '/lives': 'lives',
  '/shop': 'shop',
  '/shop-product': 'shop',
  '/shop-checkout': 'shop'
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
  const [language, setLanguage] = useState('fr');
  const [activeNavItem, setActiveNavItem] = useState('home');
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => window.localStorage.getItem(AUTH_STORAGE_KEY) === '1'
  );
  const [userName, setUserName] = useState(
    () => window.localStorage.getItem(USER_STORAGE_KEY) || 'Aminata Doe'
  );
  const { theme, toggleTheme } = useTheme();
  const currentPath = window.location.pathname.replace(/\/$/, '') || '/';

  const t = translations[language] || translations.fr;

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
    window.localStorage.setItem(AUTH_STORAGE_KEY, '1');
    window.localStorage.setItem(USER_STORAGE_KEY, normalizedName);
    window.location.href = redirectPath;
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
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
  } else if (isAuthenticated && currentPath === '/event-details') {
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
  } else if (isAuthenticated && ['/profile', '/tickets', '/orders'].includes(currentPath)) {
    pageContent = (
      <main className="section-wrapper py-10">
        <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-8 text-center shadow-soft light:border-slate-200 light:bg-white">
          <h1 className="text-3xl font-bold text-white light:text-slate-900">{currentPath.replace('/', '').replace('-', ' ')}</h1>
          <p className="mt-3 text-sm muted-text">Cette page sera detaillee dans la prochaine iteration.</p>
        </section>
      </main>
    );
  } else if (
    !isAuthenticated &&
    ((Object.values(protectedPathByNavItem).includes(currentPath) && currentPath !== '/') ||
      protectedStandalonePaths.includes(currentPath))
  ) {
    pageContent = <LoginPage onLoginSuccess={handleAuthSuccess} />;
  } else {
    pageContent = <HomePage language={language} t={t} brand={BRAND_NAME} />;
  }

  const resolvedActiveNavItem =
    isAuthenticated && navItemByProtectedPath[currentPath]
      ? navItemByProtectedPath[currentPath]
      : activeNavItem;

  const showGlobalFooter = currentPath !== '/';

  return (
    <div className="app-shell">
      <Navbar
        language={language}
        onLanguageChange={setLanguage}
        theme={theme}
        onThemeToggle={toggleTheme}
        navText={t.nav}
        brand={BRAND_NAME}
        activeItem={resolvedActiveNavItem}
        onActiveItemChange={handleNavItemChange}
        isAuthenticated={isAuthenticated}
        userName={userName}
        onLoginClick={handleLoginNavigate}
        onSignupClick={handleSignupNavigate}
        onLogout={handleLogout}
        onProfileNavigate={handleProfileNavigate}
      />

      <div className="h-20" aria-hidden="true" />

      {pageContent}

      {showGlobalFooter ? <Footer t={t} brand={BRAND_NAME} /> : null}
    </div>
  );
}
