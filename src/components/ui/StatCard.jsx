export default function StatCard({
  value,
  label,
  icon: Icon,
  className = '',
  iconWrapClassName = '',
  iconClassName = '',
  valueClassName = '',
  labelClassName = ''
}) {
  return (
    <article className={`surface-card p-5 ${className}`}>
      {Icon ? (
        <span
          className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-brand-200 light:border-brand-200 light:bg-brand-50 light:text-brand-700 ${iconWrapClassName}`}
        >
          <Icon className={`h-5 w-5 ${iconClassName}`} aria-hidden="true" />
        </span>
      ) : null}
      <p className={`text-3xl font-bold tracking-tight text-white light:text-slate-900 ${valueClassName}`}>
        {value}
      </p>
      <p className={`mt-1 text-sm font-medium muted-text ${labelClassName}`}>{label}</p>
    </article>
  );
}
