import { BarChart3, ScanLine, ShieldCheck, Ticket } from 'lucide-react';
import Button from '../ui/Button';

const benefitIcons = [Ticket, ShieldCheck, BarChart3, ScanLine];
const benefitAccentStyles = [
  {
    card: 'bg-white hover:bg-red-50',
    icon: 'bg-white text-red-600 border border-red-200',
    title: 'text-slate-900'
  },
  {
    card: 'bg-white hover:bg-red-50',
    icon: 'bg-white text-red-600 border border-red-200',
    title: 'text-slate-900'
  },
  {
    card: 'bg-white hover:bg-red-50',
    icon: 'bg-white text-red-600 border border-red-200',
    title: 'text-slate-900'
  },
  {
    card: 'bg-white hover:bg-red-50',
    icon: 'bg-white text-red-600 border border-red-200',
    title: 'text-slate-900'
  }
];

export default function OrganizerCTASection({ t }) {
  return (
    <section className="w-full bg-white py-16 md:py-20">
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="absolute -right-20 -top-16 h-64 w-64 rounded-full bg-red-500/15 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-red-700">
            {t.organizerSection.badge}
          </span>
          <h2 className="mt-4 max-w-3xl text-3xl font-bold text-slate-900 md:text-4xl">
            {t.organizerSection.title}
          </h2>
          <p className="mt-3 max-w-2xl text-slate-700">{t.organizerSection.text}</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {t.organizerSection.benefits.map((benefit, index) => {
              const Icon = benefitIcons[index] || Ticket;
              const accent = benefitAccentStyles[index] || benefitAccentStyles[0];

              return (
                <article
                  key={benefit.title}
                  className={`rounded-2xl border border-red-100 p-4 transition ${accent.card}`}
                >
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${accent.icon}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className={`mt-3 font-semibold ${accent.title}`}>{benefit.title}</h3>
                  <p className="mt-1 text-sm text-slate-700">{benefit.description}</p>
                </article>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button size="lg" className="bg-red-600 hover:bg-red-700">{t.organizerSection.cta}</Button>
            <p className="text-sm font-medium text-slate-700">{t.organizerSection.ctaHint}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
