import { CreditCard, Globe, QrCode } from 'lucide-react';

const steps = [
  {
    id: 1,
    title: 'Trouvez votre événement',
    description: "Parcourez notre catalogue d'événements par catégorie, ville ou date",
    icon: Globe
  },
  {
    id: 2,
    title: 'Payez en toute sécurité',
    description: 'Mobile Money (MTN, Moov, Wave) ou carte bancaire, vous avez le choix',
    icon: CreditCard
  },
  {
    id: 3,
    title: 'Recevez votre billet',
    description: 'Votre billet avec QR code arrive instantanément par email et dans votre compte',
    icon: QrCode
  }
];

export default function HowItWorksSection() {
  return (
    <section className="w-full bg-[#07122A] py-16 md:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-white md:text-4xl">Comment ça marche ?</h2>
          <p className="mt-3 text-sm text-slate-300 md:text-base">
            Achetez vos billets en quelques clics, c&apos;est simple et rapide
          </p>
        </div>

        <div className="relative mt-12">
          <span
            className="pointer-events-none absolute left-[18%] right-[18%] top-7 hidden border-t-2 border-dashed border-slate-500/45 md:block"
            aria-hidden="true"
          />

          <div className="grid gap-6 md:grid-cols-3 md:gap-8">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <article
                  key={step.id}
                  className="relative flex flex-col items-center px-2 py-2 text-center transition-transform duration-300 hover:-translate-y-1 md:px-4"
                >
                  <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 text-white shadow-premium">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>

                  <span className="mx-auto mt-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-blue-500 text-xs font-bold text-white">
                    {step.id}
                  </span>

                  <h3 className="mt-4 text-xl font-semibold text-white">{step.title}</h3>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-300">{step.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
