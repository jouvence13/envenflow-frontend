import { Headset, ShieldCheck, TicketCheck, Wallet } from 'lucide-react';

const benefitIcons = [Wallet, TicketCheck, Headset, ShieldCheck];

export default function WhyChooseSection({ t, stats, language }) {
  return (
    <section className="section-wrapper py-16 md:py-20">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-[28px] border border-white/4 bg-white/[0.03] p-6 shadow-soft backdrop-blur-sm light:border-slate-200/50 light:bg-white/75 md:p-8">
          <h2 className="text-3xl font-bold text-white light:text-slate-900">{t.whyChoose.title}</h2>
          <p className="mt-3 muted-text">{t.whyChoose.subtitle}</p>

          <div className="mt-6 space-y-4">
            {t.whyChoose.benefits.map((benefit, index) => {
              const Icon = benefitIcons[index] || ShieldCheck;

              return (
                <article key={benefit.title} className="rounded-2xl border border-white/4 bg-white/[0.03] p-4 light:border-slate-200/55 light:bg-slate-50/65">
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/6 text-slate-400 light:bg-slate-100/70 light:text-slate-500">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-semibold text-white light:text-slate-900">{benefit.title}</h3>
                      <p className="mt-1 text-sm muted-text">{benefit.text}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[28px] border border-white/4 bg-gradient-to-br from-slate-900/78 via-slate-900/84 to-slate-800/76 p-6 shadow-soft light:border-slate-200/55 light:from-white/90 light:via-slate-50/85 light:to-slate-100/80 md:p-8">
          <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-slate-400/10 blur-3xl" aria-hidden="true" />
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-300 light:text-slate-700">{t.labels.stats}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {stats.map((stat) => (
                <article key={stat.id} className="rounded-2xl border border-white/4 bg-white/5 p-4 backdrop-blur-sm light:border-slate-200/55 light:bg-white/65">
                  <p className="text-2xl font-bold text-white light:text-slate-900">{stat.value}</p>
                  <p className="mt-1 text-sm muted-text">{stat.label[language]}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
