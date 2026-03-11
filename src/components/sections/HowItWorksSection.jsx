import { Mail, QrCode, Search, Ticket } from 'lucide-react';

const steps = [
  {
    id: '01',
    eyebrow: "TROUVEZ L'INSPIRATION",
    title: 'EXPLOREZ',
    description:
      "Parcourez notre catalogue d'evenements exclusifs et decouvrez celui qui fera battre votre coeur.",
    icon: Search
  },
  {
    id: '02',
    eyebrow: 'PAIEMENT SECURISE',
    title: 'RESERVEZ',
    description: 'Choisissez votre billet et reglez en toute securite via Mobile Money ou carte bancaire.',
    icon: Ticket
  },
  {
    id: '03',
    eyebrow: 'BILLET NUMERIQUE',
    title: 'RECEVEZ',
    description: 'Votre ticket QR Code unique arrive instantanement par email et sur votre tableau de bord.',
    icon: Mail
  },
  {
    id: '04',
    eyebrow: "SCANNER A L'ENTREE",
    title: 'PROFITEZ',
    description: "Presentez simplement votre ecran a l'entree et plongez dans l'experience.",
    icon: QrCode
  }
];

export default function HowItWorksSection() {
  return (
    <section className="w-full bg-white py-16 md:py-24">
      <div className="relative mx-auto w-full max-w-[1400px] px-5 py-12 sm:px-8 md:px-12 md:py-16 lg:px-16">
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-red-500/12 blur-3xl"
          aria-hidden="true"
        />

        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.26em] text-red-600 sm:text-xs">
          VOTRE SUCCES EN 4 ETAPES SIMPLES
        </p>

        <h2 className="mt-5 text-center font-display text-[clamp(1.6rem,4vw,3rem)] font-extrabold uppercase leading-tight tracking-tight text-slate-900">
          COMMENT CA <span className="text-red-600">MARCHE ?</span>
        </h2>

        <div className="relative mt-8 md:mt-10">
          <span
            className="pointer-events-none absolute left-10 right-10 top-12 hidden border-t border-dashed border-slate-300 md:block"
            aria-hidden="true"
          />

          {/* Mobile: snap-scroll horizontal / Desktop: grid */}
          <div className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-2 md:overflow-visible md:pb-0 xl:grid-cols-4 xl:gap-5">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <article
                  key={step.id}
                  className="group/step relative w-[78vw] max-w-[300px] shrink-0 snap-start text-center md:w-auto md:max-w-none md:shrink"
                >
                  <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-white bg-[#f9fafb] shadow-soft transition-colors duration-200 group-hover/step:bg-red-600">
                    <Icon className="how-step-icon h-7 w-7 text-red-600 transition-colors duration-200 group-hover/step:text-white" aria-hidden="true" />
                    <span className="absolute -right-2.5 -top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                      {step.id}
                    </span>
                  </div>

                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-red-600">
                    {step.eyebrow}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold uppercase italic leading-tight text-slate-900 sm:text-3xl xl:text-2xl">
                    {step.title}
                  </h3>
                  <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-600">
                    {step.description}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Indicateurs dots — mobile uniquement */}
          <div className="mt-4 flex justify-center gap-2 md:hidden" aria-hidden="true">
            {steps.map((step) => (
              <span key={step.id} className="h-1.5 w-6 rounded-full bg-red-200 first:bg-red-600" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
