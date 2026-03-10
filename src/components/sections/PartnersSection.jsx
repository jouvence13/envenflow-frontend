import { useState } from 'react';
import { Handshake } from 'lucide-react';
import SectionHeader from '../ui/SectionHeader';

function getInitials(name) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('');
}

function PartnerLogo({ partner }) {
  const [failed, setFailed] = useState(false);

  if (!partner.logo || failed) {
    return (
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/30 to-cyan-500/30 text-sm font-bold text-white light:text-brand-700">
        {getInitials(partner.name)}
      </span>
    );
  }

  return (
    <span className="inline-flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-transparent bg-white/90 p-1.5 shadow-soft light:border-transparent">
      <img
        src={partner.logo}
        alt={`${partner.name} logo`}
        loading="lazy"
        className="h-full w-full object-contain"
        onError={() => setFailed(true)}
      />
    </span>
  );
}

export default function PartnersSection({ partners, t }) {
  const scrollingPartners = [...partners, ...partners];

  return (
    <section className="section-wrapper py-16 md:py-20">
      <SectionHeader
        icon={Handshake}
        title={t.partnersSection.title}
        subtitle={t.partnersSection.subtitle}
        className="!items-center !text-center md:!flex-col md:!items-center md:!justify-center [&>div]:mx-auto [&>div>p]:mx-auto"
      />

      <div className="group relative overflow-hidden rounded-3xl border border-transparent bg-white/5 p-4 light:border-transparent light:bg-white/70">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-[rgb(var(--bg))] to-transparent light:from-[rgb(var(--bg-soft))]" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-[rgb(var(--bg))] to-transparent light:from-[rgb(var(--bg-soft))]" />

        <div className="partners-marquee-track flex w-max gap-4 group-hover:[animation-play-state:paused]">
          {scrollingPartners.map((partner, index) => (
            <article
              key={`${partner.id}-${index}`}
              aria-hidden={index >= partners.length}
              className="surface-card border-transparent light:border-transparent flex min-w-[180px] flex-col items-center justify-center gap-2 p-4 text-center transition hover:-translate-y-1 hover:shadow-premium"
            >
              <PartnerLogo partner={partner} />
              <h3 className="text-sm font-semibold text-white light:text-slate-900">{partner.name}</h3>
              <p className="text-xs muted-text">{partner.tagline}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
