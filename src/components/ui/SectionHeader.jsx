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
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-100 bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-900 shadow-soft">
          {Icon ? <Icon className="h-4 w-4 text-red-600" aria-hidden="true" /> : null}
          <span>{title}</span>
        </div>
        <h2 className="text-2xl font-bold text-black md:text-3xl">{title}</h2>
        {subtitle ? <p className="mt-2 max-w-2xl text-black/80">{subtitle}</p> : null}
      </div>
      {cta ? (
        <button
          type="button"
          onClick={onCtaClick}
          className="group inline-flex items-center gap-2 self-start text-sm font-semibold text-red-700 transition hover:text-red-800"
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
