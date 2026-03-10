import { Compass, Filter, RefreshCcw, Sparkles } from 'lucide-react';
import CategoryPill from '../ui/CategoryPill';

const categoryHints = {
  all: {
    fr: 'Parcourez tous les evenements disponibles en un seul flux.',
    en: 'Browse every available event in one unified feed.'
  },
  parties: {
    fr: 'Soirees et experiences nightlife tendance.',
    en: 'Nightlife parties and trending experiences.'
  },
  concerts: {
    fr: 'Concerts live, showcases et grands shows.',
    en: 'Live concerts, showcases, and major shows.'
  },
  festivals: {
    fr: 'Festivals culture, food et musique sur plusieurs jours.',
    en: 'Multi-day culture, food, and music festivals.'
  },
  sports: {
    fr: 'Matchs, competitions et rendez-vous sportifs majeurs.',
    en: 'Matches, competitions, and major sports fixtures.'
  },
  conferences: {
    fr: 'Conferences premium et networking professionnel.',
    en: 'Premium conferences and professional networking.'
  },
  theatre: {
    fr: 'Pieces, stand-up et spectacles de scene.',
    en: 'Plays, stand-up, and stage performances.'
  },
  cinema: {
    fr: 'Avant-premieres, projections privees et cinema.',
    en: 'Premieres, private screenings, and cinema nights.'
  }
};

export default function CategorySection({
  categories,
  selectedCategory,
  onSelect,
  language,
  t,
  categoryCounts
}) {
  const categoriesWithCount = categories.map((category) => ({
    ...category,
    count: categoryCounts?.[category.id] ?? 0
  }));

  const totalEvents = categoryCounts?.all ?? 0;
  const selectedCategoryData =
    categoriesWithCount.find((category) => category.id === selectedCategory) || categoriesWithCount[0];
  const selectedHint =
    categoryHints[selectedCategoryData?.id]?.[language] ||
    (language === 'fr' ? 'Decouvrez cette categorie.' : 'Discover this category.');

  return (
    <section className="w-full">
      <div className="relative min-h-[calc(100svh-5rem)] overflow-hidden border-y border-white/[0.03] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-900 light:border-slate-200/45 light:from-white light:via-slate-50 light:to-slate-100">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-slate-500/15 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-slate-400/10 blur-3xl" aria-hidden="true" />

        <div className="relative mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-7xl flex-col justify-center px-4 py-6 sm:px-6 md:py-8 lg:px-8 lg:py-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-200 light:border-slate-300/60 light:bg-white light:text-slate-700">
                <Compass className="h-3.5 w-3.5" />
                {t.categorySection.title}
              </span>

              <h2 className="mt-4 text-2xl font-bold text-white light:text-slate-900 md:text-3xl">
                {t.categorySection.title}
              </h2>

              <p className="mt-2 muted-text">{t.categorySection.subtitle}</p>
            </div>

            <div className="inline-flex items-center gap-3 self-start rounded-2xl border border-white/5 bg-white/[0.06] px-4 py-2.5 shadow-soft backdrop-blur-sm light:border-slate-200/60 light:bg-white">
              <Sparkles className="h-4 w-4 text-slate-200 light:text-slate-700" />
              <span className="text-sm font-semibold text-slate-100 light:text-slate-800">
                {selectedCategoryData?.label?.[language]}
              </span>
              <span className="rounded-full bg-slate-900/70 px-2 py-1 text-xs font-bold text-slate-200 light:bg-slate-100 light:text-slate-700">
                {selectedCategoryData?.count ?? 0}
              </span>
            </div>
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(220px,280px)_1fr]">
            <aside className="rounded-3xl border border-white/5 bg-white/[0.05] p-5 shadow-soft backdrop-blur-md light:border-slate-200/60 light:bg-white">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-200 light:text-slate-700">
                {language === 'fr' ? 'Focus categorie' : 'Category focus'}
              </p>
              <h3 className="mt-2 text-xl font-bold text-white light:text-slate-900">
                {selectedCategoryData?.label?.[language]}
              </h3>
              <p className="mt-2 text-sm muted-text">{selectedHint}</p>
              <p className="mt-4 text-xs font-semibold text-slate-300 light:text-slate-600">
                {language === 'fr'
                  ? `${selectedCategoryData?.count ?? 0} resultats dans cette categorie`
                  : `${selectedCategoryData?.count ?? 0} results in this category`}
              </p>

              {selectedCategory !== 'all' ? (
                <button
                  type="button"
                  onClick={() => onSelect('all')}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/8 bg-white/5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-200 transition hover:border-white/15 hover:bg-white/10 hover:text-white light:border-slate-300/70 light:bg-white light:text-slate-700 light:hover:border-slate-300 light:hover:bg-slate-50"
                >
                  <RefreshCcw className="h-3.5 w-3.5" />
                  {language === 'fr' ? 'Reinitialiser' : 'Reset'}
                </button>
              ) : null}
            </aside>

            <div className="rounded-3xl border border-white/5 bg-white/[0.05] p-4 shadow-soft backdrop-blur-md light:border-slate-200/60 light:bg-white">
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-slate-200 light:text-slate-700">
                  <Filter className="h-4 w-4 text-slate-300 light:text-slate-600" />
                  {language === 'fr' ? 'Filtrage rapide' : 'Quick filter'}
                </p>
                <p className="text-xs font-medium text-slate-400 light:text-slate-600">
                  {language === 'fr'
                    ? `${totalEvents} evenements disponibles`
                    : `${totalEvents} available events`}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {categoriesWithCount.map((category) => (
                  <CategoryPill
                    key={category.id}
                    category={category}
                    language={language}
                    active={selectedCategory === category.id}
                    onClick={onSelect}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
