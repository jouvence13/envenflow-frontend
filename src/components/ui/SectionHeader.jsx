export default function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  cta,
  onCtaClick,
  className = ''
}) {
  return (
    <div
      className={`mb-8 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between ${className}`}
    >
      <div>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand-200 light:border-brand-200 light:bg-brand-50 light:text-brand-700">
          {Icon ? <Icon className="h-3.5 w-3.5" aria-hidden="true" /> : null}
          <span>{title}</span>
        </div>
        <h2 className="text-2xl font-bold text-white light:text-slate-900 md:text-3xl">{title}</h2>
        {subtitle ? <p className="mt-2 max-w-2xl muted-text">{subtitle}</p> : null}
      </div>
      {cta ? (
        <button
          type="button"
          onClick={onCtaClick}
          className="group inline-flex items-center gap-2 self-start text-sm font-semibold text-brand-200 transition hover:text-brand-100 light:text-brand-700 light:hover:text-brand-600"
        >
          {cta}
          <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
            {'->'}
          </span>
        </button>
      ) : null}
    </div>
  );
}
