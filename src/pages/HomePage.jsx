import { useMemo, useState } from 'react';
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
import TrustStatsSection from '../components/sections/TrustStatsSection';
import FinalCTASection from '../components/sections/FinalCTASection';
import Footer from '../components/layout/Footer';
import { heroSlides } from '../data/heroSlides';
import { categories } from '../data/categories';
import { featuredEvents } from '../data/featuredEvents';
import { pastEvents } from '../data/pastEvents';
import { products } from '../data/products';
import { contests } from '../data/contests';
import { partners } from '../data/partners';
import { partnerStats, platformStats, trustBadges, whyChoosePanelStats } from '../data/stats';

export default function HomePage({ language, t, brand }) {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categoryCounts = useMemo(() => {
    const allEvents = [...featuredEvents, ...pastEvents];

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
  }, []);

  const filteredFeaturedEvents = useMemo(() => {
    if (selectedCategory === 'all') {
      return featuredEvents;
    }

    return featuredEvents.filter((event) => event.categoryId === selectedCategory);
  }, [selectedCategory]);

  const filteredPastEvents = useMemo(() => {
    if (selectedCategory === 'all') {
      return pastEvents;
    }

    return pastEvents.filter((event) => event.categoryId === selectedCategory);
  }, [selectedCategory]);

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
          <FeaturedEventsSection
            events={filteredFeaturedEvents.length ? filteredFeaturedEvents : featuredEvents}
            language={language}
            t={t}
          />
        </div>

        <PastEventsSection
          events={filteredPastEvents.length ? filteredPastEvents : pastEvents}
          language={language}
          t={t}
        />

        <div id="shop">
          <ShopSection products={products} language={language} t={t} />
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

        <TrustStatsSection t={t} stats={platformStats} trustBadges={trustBadges} language={language} />

        <FinalCTASection t={t} />
      </main>

      <Footer t={t} brand={brand} />
    </div>
  );
}
