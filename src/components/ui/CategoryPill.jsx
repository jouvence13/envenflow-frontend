import {
  Drama,
  Film,
  GraduationCap,
  HeartHandshake,
  LayoutGrid,
  MicVocal,
  Music2,
  PartyPopper,
  Sparkles,
  Trophy,
  UtensilsCrossed
} from 'lucide-react';

const iconMap = {
  LayoutGrid,
  PartyPopper,
  Music2,
  Sparkles,
  Trophy,
  MicVocal,
  Drama,
  Film,
  GraduationCap,
  UtensilsCrossed,
  HeartHandshake
};

export default function CategoryPill({ category, active, language, onClick }) {
  const Icon = iconMap[category.icon] || LayoutGrid;

  return (
    <button
      type="button"
      onClick={() => onClick(category.id)}
      className={`group w-full rounded-2xl border p-4 text-left transition-colors duration-200 ${
        active
          ? 'border-red-500 bg-red-600 text-white shadow-soft'
          : 'border-red-100 bg-white text-black shadow-soft hover:border-red-300 hover:bg-red-50 hover:text-black'
      }`}
      aria-pressed={active}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition ${
            active
              ? 'bg-white/20 text-white'
              : 'bg-red-50 text-red-700 group-hover:bg-red-100 group-hover:text-red-800'
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>

        <span
          className={`inline-flex min-w-7 items-center justify-center rounded-full px-2 py-1 text-xs font-bold ${
            active
              ? 'bg-black/25 text-white'
              : 'bg-black/5 text-black'
          }`}
        >
          {category.count}
        </span>
      </div>

      <p className="mt-4 text-sm font-semibold tracking-wide">{category.label[language]}</p>

      <p
        className={`mt-1 text-xs ${
          active ? 'text-white/90' : 'text-black/70'
        }`}
      >
        Filtrer cette categorie
      </p>

      {category.count === 0 ? (
        <span className="sr-only">Aucun evenement</span>
      ) : null}
    </button>
  );
}
