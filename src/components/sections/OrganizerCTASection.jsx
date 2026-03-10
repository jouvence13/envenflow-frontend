import { BarChart3, ScanLine, ShieldCheck, Ticket } from 'lucide-react';
import Button from '../ui/Button';

const benefitIcons = [Ticket, ShieldCheck, BarChart3, ScanLine];
const benefitAccentStyles = [
  {
    card: 'bg-gradient-to-br from-cyan-500/14 to-cyan-500/5 hover:from-cyan-500/20 hover:to-cyan-500/8 light:from-cyan-50 light:to-white',
    icon: 'bg-cyan-500/20 text-cyan-100 light:bg-cyan-100 light:text-cyan-700',
    title: 'text-cyan-100 light:text-cyan-800'
  },
  {
    card: 'bg-gradient-to-br from-emerald-500/14 to-emerald-500/5 hover:from-emerald-500/20 hover:to-emerald-500/8 light:from-emerald-50 light:to-white',
    icon: 'bg-emerald-500/20 text-emerald-100 light:bg-emerald-100 light:text-emerald-700',
    title: 'text-emerald-100 light:text-emerald-800'
  },
  {
    card: 'bg-gradient-to-br from-violet-500/14 to-violet-500/5 hover:from-violet-500/20 hover:to-violet-500/8 light:from-violet-50 light:to-white',
    icon: 'bg-violet-500/20 text-violet-100 light:bg-violet-100 light:text-violet-700',
    title: 'text-violet-100 light:text-violet-800'
  },
  {
    card: 'bg-gradient-to-br from-amber-500/14 to-amber-500/5 hover:from-amber-500/20 hover:to-amber-500/8 light:from-amber-50 light:to-white',
    icon: 'bg-amber-500/20 text-amber-100 light:bg-amber-100 light:text-amber-700',
    title: 'text-amber-100 light:text-amber-800'
  }
];

export default function OrganizerCTASection({ t }) {
  return (
    <section className="section-wrapper py-16 md:py-20">
      <div className="relative overflow-hidden rounded-[28px] border border-transparent bg-gradient-to-br from-slate-900 via-slate-900 to-brand-900/60 p-6 shadow-premium light:border-transparent light:from-white light:via-brand-50 light:to-cyan-50 md:p-10">
        <div className="absolute -right-20 -top-16 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <span className="inline-flex items-center rounded-full border border-transparent bg-brand-500/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-100 light:border-transparent light:text-brand-700">
            {t.organizerSection.badge}
          </span>
          <h2 className="mt-4 max-w-3xl text-3xl font-bold text-white light:text-slate-900 md:text-4xl">
            {t.organizerSection.title}
          </h2>
          <p className="mt-3 max-w-2xl muted-text">{t.organizerSection.text}</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {t.organizerSection.benefits.map((benefit, index) => {
              const Icon = benefitIcons[index] || Ticket;
              const accent = benefitAccentStyles[index] || benefitAccentStyles[0];

              return (
                <article
                  key={benefit.title}
                  className={`rounded-2xl border border-transparent p-4 transition ${accent.card}`}
                >
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-transparent ${accent.icon}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className={`mt-3 font-semibold ${accent.title}`}>{benefit.title}</h3>
                  <p className="mt-1 text-sm muted-text">{benefit.description}</p>
                </article>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button size="lg">{t.organizerSection.cta}</Button>
            <p className="text-sm font-medium text-slate-300 light:text-slate-700">{t.organizerSection.ctaHint}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
