import Button from '../ui/Button';

export default function FinalCTASection({ t }) {
  return (
    <section className="section-wrapper pb-20 pt-16 md:pt-20">
      <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-r from-brand-700/30 via-cyan-700/20 to-violet-700/25 p-8 shadow-premium light:border-brand-200 light:from-brand-50 light:via-cyan-50 light:to-violet-50 md:p-12">
        <div className="absolute -bottom-24 -right-16 h-60 w-60 rounded-full bg-brand-500/30 blur-3xl" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <h2 className="text-3xl font-bold text-white light:text-slate-900 md:text-4xl">{t.finalCta.title}</h2>
          <p className="mt-3 muted-text">{t.finalCta.text}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button size="lg">{t.finalCta.primary}</Button>
            <Button variant="secondary" size="lg">
              {t.finalCta.secondary}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
