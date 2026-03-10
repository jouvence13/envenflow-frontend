import { MessageCircleHeart, ShieldCheck, Star, Users2 } from 'lucide-react';
import SectionHeader from '../ui/SectionHeader';
import StatCard from '../ui/StatCard';

const cardIcons = [Users2, ShieldCheck, Star, MessageCircleHeart];

export default function TrustStatsSection({ t, stats, trustBadges, language }) {
  return (
    <section className="section-wrapper py-16 md:py-20">
      <SectionHeader
        title={t.trustSection.title}
        subtitle={t.trustSection.subtitle}
        className="!items-center !text-center md:!flex-col md:!items-center md:!justify-center [&>div]:mx-auto [&>div>p]:mx-auto"
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = cardIcons[index] || Users2;

          return (
            <StatCard
              key={stat.id}
              value={stat.value}
              label={stat.label[language]}
              icon={Icon}
              className="border-white/5 light:border-slate-200/45"
            />
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {trustBadges.map((badge, index) => {
          const Icon = cardIcons[index] || ShieldCheck;

          return (
            <div
              key={badge.id}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-100 light:border-slate-300 light:bg-white light:text-slate-700"
            >
              <Icon className="h-4 w-4 text-brand-300 light:text-brand-600" />
              {badge.label[language]}
            </div>
          );
        })}
      </div>
    </section>
  );
}
