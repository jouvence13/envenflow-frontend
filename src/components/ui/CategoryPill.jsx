import {
  Drama,
  Film,
  LayoutGrid,
  MicVocal,
  Music2,
  PartyPopper,
  Sparkles,
  Trophy
} from 'lucide-react';

const iconMap = {
  LayoutGrid,
  PartyPopper,
  Music2,
  Sparkles,
  Trophy,
  MicVocal,
  Drama,
  Film
};

export default function CategoryPill({ category, active, language, onClick }) {
  const Icon = iconMap[category.icon] || LayoutGrid;

  return (
    <button
      type="button"
      onClick={() => onClick(category.id)}
      className={`group w-full rounded-2xl border p-4 text-left transition-colors duration-200 ${
        active
          ? 'border-white/10 bg-white/[0.14] text-white shadow-soft light:border-slate-300/70 light:bg-slate-100 light:text-slate-900'
          : 'border-white/5 bg-white/[0.04] text-slate-200 shadow-soft hover:border-white/12 hover:bg-white/[0.08] hover:text-white light:border-slate-200/70 light:bg-white light:text-slate-700 light:hover:border-slate-300/80 light:hover:bg-slate-50'
      }`}
      aria-pressed={active}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition ${
            active
              ? 'bg-white/20 text-white light:bg-slate-200 light:text-slate-800'
              : 'bg-white/10 text-slate-200 group-hover:bg-white/15 group-hover:text-white light:bg-slate-100 light:text-slate-700 light:group-hover:bg-slate-200'
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>

        <span
          className={`inline-flex min-w-7 items-center justify-center rounded-full px-2 py-1 text-xs font-bold ${
            active
              ? 'bg-white/20 text-white light:bg-slate-300 light:text-slate-900'
              : 'bg-white/10 text-slate-200 light:bg-slate-100 light:text-slate-700'
          }`}
        >
          {category.count}
        </span>
      </div>

      <p className="mt-4 text-sm font-semibold tracking-wide">{category.label[language]}</p>

      <p
        className={`mt-1 text-xs ${
          active ? 'text-white/90' : 'text-slate-400 light:text-slate-500'
        }`}
      >
        {language === 'fr' ? 'Filtrer cette categorie' : 'Filter this category'}
      </p>

      {category.count === 0 ? (
        <span className="sr-only">{language === 'fr' ? 'Aucun evenement' : 'No events yet'}</span>
      ) : null}
    </button>
  );
}
