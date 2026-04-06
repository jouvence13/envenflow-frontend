import { Compass, Filter, RefreshCcw, Zap } from 'lucide-react';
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
  },
  trainings: {
    fr: 'Formations, ateliers et sessions de montee en competence.',
    en: 'Trainings, workshops, and upskilling sessions.'
  },
  food: {
    fr: 'Experiences culinaires, degustations et rendez-vous food.',
    en: 'Food experiences, tastings, and culinary events.'
  },
  lifestyle: {
    fr: 'Bien-etre, inspiration et experiences lifestyle.',
    en: 'Wellness, inspiration, and lifestyle experiences.'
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
    'Decouvrez cette categorie.';

  return (
    <section className="w-full">
      <div className="relative min-h-[calc(100svh-5rem)] overflow-hidden bg-white">

        <div className="relative mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-7xl flex-col justify-center px-4 py-6 sm:px-6 md:py-8 lg:px-8 lg:py-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-100 bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-900 shadow-soft">
                <Compass className="h-4 w-4 text-red-600" />
                {t.categorySection.title}
              </span>

              <h2 className="mt-4 text-2xl font-bold text-black md:text-3xl">
                {t.categorySection.title}
              </h2>

              <p className="mt-2 text-black/80">{t.categorySection.subtitle}</p>
            </div>

            <div className="inline-flex items-center gap-3 self-start rounded-2xl border border-red-200 bg-white px-4 py-2.5 shadow-soft backdrop-blur-sm">
              <Zap className="h-4 w-4 text-red-600" />
              <span className="text-sm font-semibold text-black">
                {selectedCategoryData?.label?.[language]}
              </span>
              <span className="rounded-full bg-black px-2 py-1 text-xs font-bold text-white">
                {selectedCategoryData?.count ?? 0}
              </span>
            </div>
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(220px,280px)_1fr]">
            <aside className="rounded-3xl border border-red-100 bg-white p-5 shadow-soft backdrop-blur-md">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-red-700">
                Focus categorie
              </p>
              <h3 className="mt-2 text-xl font-bold text-black">
                {selectedCategoryData?.label?.[language]}
              </h3>
              <p className="mt-2 text-sm text-black/80">{selectedHint}</p>
              <p className="mt-4 text-xs font-semibold text-black/75">
                {selectedCategoryData?.count ?? 0} resultats dans cette categorie
              </p>

              {selectedCategory !== 'all' ? (
                <button
                  type="button"
                  onClick={() => onSelect('all')}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-red-700 transition hover:border-red-400 hover:bg-red-50 hover:text-red-800"
                >
                  <RefreshCcw className="h-3.5 w-3.5" />
                  Reinitialiser
                </button>
              ) : null}
            </aside>

            <div className="rounded-3xl border border-red-100 bg-white p-4 shadow-soft backdrop-blur-md">
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-black">
                  <Filter className="h-4 w-4 text-red-600" />
                  Filtrage rapide
                </p>
                <p className="text-xs font-medium text-black/70">
                  {totalEvents} evenements disponibles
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
