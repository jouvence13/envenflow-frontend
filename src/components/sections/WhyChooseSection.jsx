import { Headset, ShieldCheck, TicketCheck, Wallet } from 'lucide-react';

const benefitIcons = [Wallet, TicketCheck, Headset, ShieldCheck];

export default function WhyChooseSection({ t, stats, language }) {
  const scrollingBenefits = [...t.whyChoose.benefits, ...t.whyChoose.benefits];

  return (
    <section className="w-full bg-white py-16 md:py-20">
      <div className="w-full px-0">
        {/* Pleine largeur : avantages défilants */}
        <div className="w-full rounded-[28px] bg-white p-6 shadow-soft md:p-8">
          <h2 className="text-3xl font-bold text-black">
            {t.whyChoose.title.split(/(Evenflow)/i).map((part, i) =>
              part.toLowerCase() === 'evenflow' ? (
                <span key={i}>
                  <span className="text-red-600">Even</span>
                  <span className="text-black">flow</span>
                </span>
              ) : (
                part
              )
            )}
          </h2>
          <p className="mt-3 text-black">{t.whyChoose.subtitle}</p>

          <div className="group relative mt-6 overflow-hidden rounded-2xl border border-red-100 bg-rose-50/30 p-3">
            <div
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent"
              aria-hidden="true"
            />

            <div className="why-marquee-track flex w-max gap-4 group-hover:[animation-play-state:paused]">
              {scrollingBenefits.map((benefit, index) => {
                const Icon = benefitIcons[index % benefitIcons.length] || ShieldCheck;
                return (
                  <article
                    key={index}
                    className="min-w-[280px] max-w-[320px] shrink-0 rounded-2xl border border-red-100 bg-white p-4"
                  >
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-semibold text-black">{benefit.title}</h3>
                        <p className="mt-1 text-sm text-black">{benefit.text}</p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
