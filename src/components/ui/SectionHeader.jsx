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
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-red-700">
          {Icon ? <Icon className="h-3.5 w-3.5" aria-hidden="true" /> : null}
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
