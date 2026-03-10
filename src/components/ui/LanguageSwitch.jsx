export default function LanguageSwitch({ language, onChange }) {
  const options = ['fr', 'en'];

  return (
    <div
      className="inline-flex rounded-xl border border-white/15 bg-white/5 p-1 light:border-slate-300 light:bg-white"
      role="group"
      aria-label="Language switch"
    >
      {options.map((option) => {
        const active = language === option;

        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
              active
                ? 'bg-brand-500 text-white shadow-soft'
                : 'text-slate-300 hover:text-white light:text-slate-600 light:hover:text-slate-900'
            }`}
            aria-pressed={active}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
