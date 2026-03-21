import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import HeroSlider from '../components/hero/HeroSlider';
import CategorySection from '../components/sections/CategorySection';
import FeaturedEventsSection from '../components/sections/FeaturedEventsSection';
import PastEventsSection from '../components/sections/PastEventsSection';
import ShopSection from '../components/sections/ShopSection';
import ContestSection from '../components/sections/ContestSection';
import OrganizerCTASection from '../components/sections/OrganizerCTASection';
import PartnersSection from '../components/sections/PartnersSection';
import HowItWorksSection from '../components/sections/HowItWorksSection';
import WhyChooseSection from '../components/sections/WhyChooseSection';
import FinalCTASection from '../components/sections/FinalCTASection';
import Footer from '../components/layout/Footer';
import { heroSlides } from '../data/heroSlides';
import { categories } from '../data/categories';
import { partners } from '../data/partners';
import { partnerStats, whyChoosePanelStats } from '../data/stats';
import { listPublicContests, listPublicEvents } from '../lib/accountClient';
import { normalizeEventCardData } from '../lib/eventPresentation';
import { listMarketplaceProducts } from '../lib/shopClient';
import { mapContestToHomeCard, mapProductToHomeCard } from '../lib/publicContentPresentation';

export default function HomePage({ language, t, brand }) {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState('');

  const [shopProducts, setShopProducts] = useState([]);
  const [contests, setContests] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadEvents() {
      setEventsLoading(true);
      setEventsError('');

      try {
        const payload = await listPublicEvents({ page: 1, limit: 100 });

        if (!active) {
          return;
        }

        const rows = Array.isArray(payload?.data) ? payload.data : [];
        setEvents(rows.map((item, index) => normalizeEventCardData(item, index)));
      } catch {
        if (!active) {
          return;
        }

        setEventsError('Impossible de charger les evenements publics pour la page d accueil.');
      } finally {
        if (active) {
          setEventsLoading(false);
        }
      }
    }

    void loadEvents();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadCatalog() {
      setCatalogLoading(true);
      setCatalogError('');

      const [productsResult, contestsResult] = await Promise.allSettled([
        listMarketplaceProducts({ page: 1, limit: 8 }),
        listPublicContests({ page: 1, limit: 8 })
      ]);

      if (!active) {
        return;
      }

      if (productsResult.status === 'fulfilled') {
        const rows = Array.isArray(productsResult.value) ? productsResult.value : [];
        setShopProducts(rows.map((item) => mapProductToHomeCard(item)).slice(0, 4));
      } else {
        setShopProducts([]);
      }

      if (contestsResult.status === 'fulfilled') {
        const rows = Array.isArray(contestsResult.value?.data) ? contestsResult.value.data : [];
        setContests(rows.map((item) => mapContestToHomeCard(item)).slice(0, 4));
      } else {
        setContests([]);
      }

      if (productsResult.status === 'rejected' || contestsResult.status === 'rejected') {
        setCatalogError('Une partie du catalogue public (shop/concours) est indisponible pour le moment.');
      }

      setCatalogLoading(false);
    }

    void loadCatalog();

    return () => {
      active = false;
    };
  }, []);

  const categoryCounts = useMemo(() => {
    const allEvents = events;

    return categories.reduce(
      (acc, category) => {
        acc[category.id] =
          category.id === 'all'
            ? allEvents.length
            : allEvents.filter((event) => event.categoryId === category.id).length;

        return acc;
      },
      { all: allEvents.length }
    );
  }, [events]);

  const filteredEvents = useMemo(() => {
    if (selectedCategory === 'all') {
      return events;
    }

    return events.filter((event) => event.categoryId === selectedCategory);
  }, [events, selectedCategory]);

  const filteredFeaturedEvents = useMemo(() => {
    return filteredEvents.filter((event) => event.featured && !event.past);
  }, [filteredEvents]);

  const filteredPastEvents = useMemo(() => {
    return filteredEvents.filter((event) => event.past);
  }, [filteredEvents]);

  return (
    <div className="app-shell">
      <main>
        <div id="hero">
          <HeroSlider slides={heroSlides} language={language} />
        </div>

        <CategorySection
          categories={categories}
          selectedCategory={selectedCategory}
          onSelect={setSelectedCategory}
          language={language}
          t={t}
          categoryCounts={categoryCounts}
        />

        <div id="featured-events">
          {eventsError ? (
            <div className="section-wrapper pb-6">
              <div className="rounded-3xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 shadow-soft">
                {eventsError}
              </div>
            </div>
          ) : null}

          {eventsLoading ? (
            <div className="section-wrapper pb-6">
              <div className="rounded-3xl border border-red-100 bg-white p-4 text-sm text-black/75 shadow-soft">
                <p className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Chargement des evenements publics...
                </p>
              </div>
            </div>
          ) : null}

          <FeaturedEventsSection
            events={filteredFeaturedEvents}
            language={language}
            t={t}
          />
        </div>

        <PastEventsSection
          events={filteredPastEvents}
          language={language}
          t={t}
        />

        {catalogError ? (
          <div className="section-wrapper pb-2">
            <div className="rounded-3xl border border-amber-300/35 bg-amber-500/12 p-4 text-sm text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700">
              {catalogError}
            </div>
          </div>
        ) : null}

        {catalogLoading ? (
          <div className="section-wrapper pb-2">
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
              <p className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Chargement du catalogue shop et concours...
              </p>
            </div>
          </div>
        ) : null}

        <div id="shop">
          <ShopSection products={shopProducts} language={language} t={t} />
        </div>

        <div id="contests">
          <ContestSection contests={contests} language={language} t={t} />
        </div>

        <OrganizerCTASection t={t} />

        <PartnersSection partners={partners} stats={partnerStats} language={language} t={t} />

        <div id="how-it-works">
          <HowItWorksSection t={t} />
        </div>

        <WhyChooseSection t={t} stats={whyChoosePanelStats} language={language} />

        <FinalCTASection t={t} />
      </main>

      <Footer t={t} brand={brand} />
    </div>
  );
}
