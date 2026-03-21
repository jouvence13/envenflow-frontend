function joinClasses(...values) {
  return values.filter(Boolean).join(' ');
}

export const ORGANIZER_FIELD_CLASS =
  'h-11 w-full rounded-xl border border-white/10 bg-slate-950/65 px-3 text-sm text-white transition placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60 light:border-slate-300 light:bg-white light:text-slate-800';

export const ORGANIZER_TEXTAREA_CLASS =
  'w-full rounded-xl border border-white/10 bg-slate-950/65 p-3 text-sm text-white transition placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60 light:border-slate-300 light:bg-white light:text-slate-800';

const BUTTON_BASE =
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 light:focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-60';

function sectionSurface(tone = 'neutral') {
  if (tone === 'brand') {
    return 'rounded-3xl border border-brand-400/25 bg-gradient-to-br from-brand-500/18 via-slate-900/70 to-slate-900/70 shadow-soft light:border-brand-300/50 light:from-brand-50 light:via-white light:to-white';
  }

  if (tone === 'muted') {
    return 'rounded-3xl border border-white/10 bg-slate-900/60 shadow-soft light:border-slate-200 light:bg-slate-50/70';
  }

  return 'rounded-3xl border border-white/10 bg-slate-900/65 shadow-soft light:border-slate-200 light:bg-white';
}

export function OrganizerPageHeader({ eyebrow, title, description, actions, details = [] }) {
  return (
    <section className={sectionSurface('brand')}>
      <div className="p-6 sm:p-8">
        {eyebrow ? (
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-200 light:border-slate-300 light:bg-white light:text-slate-700">
            {eyebrow}
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <h1 className="text-3xl font-bold text-white light:text-slate-900 sm:text-4xl">{title}</h1>
            {description ? <p className="text-sm text-slate-300 light:text-slate-600 sm:text-base">{description}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>

        {details.length ? (
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {details.map((item) => (
              <article
                key={item.label}
                className="rounded-2xl border border-white/15 bg-white/5 p-3 light:border-slate-300 light:bg-white"
              >
                <p className="text-xs uppercase tracking-[0.12em] text-slate-400 light:text-slate-500">{item.label}</p>
                <p className="mt-1.5 text-sm font-semibold text-white light:text-slate-900">{item.value || '-'}</p>
                {item.hint ? <p className="mt-1 text-xs text-slate-300 light:text-slate-600">{item.hint}</p> : null}
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function OrganizerStatsRow({ items }) {
  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <article
          key={item.label}
          className={joinClasses(
            'rounded-2xl border p-4',
            item.tone === 'positive'
              ? 'border-emerald-300/35 bg-emerald-500/10 light:border-emerald-300 light:bg-emerald-50'
              : item.tone === 'warning'
                ? 'border-amber-300/35 bg-amber-500/10 light:border-amber-300 light:bg-amber-50'
                : 'border-white/10 bg-white/[0.03] light:border-slate-200 light:bg-white'
          )}
        >
          <p className="text-xs uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">{item.label}</p>
          <p className="mt-1 text-2xl font-bold text-white light:text-slate-900">{item.value}</p>
          {item.helper ? <p className="mt-1 text-xs text-slate-400 light:text-slate-600">{item.helper}</p> : null}
        </article>
      ))}
    </section>
  );
}

export function OrganizerSectionCard({
  title,
  subtitle,
  icon: Icon,
  actions,
  children,
  className = '',
  tone = 'neutral'
}) {
  return (
    <article className={joinClasses(sectionSurface(tone), className)}>
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="inline-flex items-center gap-2 text-lg font-bold text-white light:text-slate-900">
              {Icon ? <Icon className="h-5 w-5 text-brand-200 light:text-brand-600" /> : null}
              {title}
            </h2>
            {subtitle ? <p className="mt-1 text-sm text-slate-300 light:text-slate-600">{subtitle}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>

        <div className="mt-4">{children}</div>
      </div>
    </article>
  );
}

export function OrganizerActionBar({ left, right, className = '' }) {
  return (
    <div className={joinClasses('flex flex-wrap items-center justify-between gap-2', className)}>
      <div className="flex flex-wrap items-center gap-2">{left}</div>
      <div className="flex flex-wrap items-center gap-2">{right}</div>
    </div>
  );
}

export function OrganizerEmptyState({ title, description, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/20 bg-white/[0.03] p-6 text-center light:border-slate-300 light:bg-slate-50">
      <p className="text-base font-semibold text-white light:text-slate-900">{title}</p>
      {description ? <p className="mt-1 text-sm text-slate-300 light:text-slate-600">{description}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function FormSection({ title, description, children }) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-300 light:text-slate-700">{title}</h3>
        {description ? <p className="mt-1 text-xs text-slate-400 light:text-slate-500">{description}</p> : null}
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function StatusBadge({ label, tone = 'neutral', className = '' }) {
  const toneClass =
    tone === 'success'
      ? 'border-emerald-300/40 bg-emerald-500/15 text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700'
      : tone === 'danger'
        ? 'border-rose-300/40 bg-rose-500/15 text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700'
        : tone === 'warning'
          ? 'border-amber-300/40 bg-amber-500/15 text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700'
          : tone === 'info'
            ? 'border-cyan-300/40 bg-cyan-500/15 text-cyan-100 light:border-cyan-300 light:bg-cyan-100 light:text-cyan-700'
            : 'border-slate-300/40 bg-slate-500/15 text-slate-100 light:border-slate-300 light:bg-slate-200 light:text-slate-700';

  return (
    <span
      className={joinClasses('rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]', toneClass, className)}
    >
      {label}
    </span>
  );
}

export function PrimaryButton({ className = '', children, type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={joinClasses(BUTTON_BASE, 'h-10 bg-brand-600 text-white hover:bg-brand-700 focus-visible:ring-brand-500/60', className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ className = '', children, type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={joinClasses(
        BUTTON_BASE,
        'h-10 border border-white/15 bg-white/[0.03] text-white hover:bg-white/[0.1] focus-visible:ring-slate-400/60 light:border-slate-300 light:bg-slate-50 light:text-slate-700 light:hover:bg-slate-100',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function DangerButton({ className = '', children, type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={joinClasses(BUTTON_BASE, 'h-10 bg-rose-600 text-white hover:bg-rose-500 focus-visible:ring-rose-400/60', className)}
      {...props}
    >
      {children}
    </button>
  );
}
