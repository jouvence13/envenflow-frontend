import Button from '../ui/Button';

export default function FinalCTASection({ t }) {
  return (
    <section className="section-wrapper pb-20 pt-16 md:pt-20">
      <div className="relative overflow-hidden rounded-[28px] border border-amber-200 bg-gradient-to-r from-amber-100 via-orange-100 to-red-100 p-8 shadow-premium md:p-12">
        <div className="absolute -bottom-24 -right-16 h-60 w-60 rounded-full bg-orange-400/25 blur-3xl" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <h2 className="text-3xl font-bold text-black md:text-4xl">{t.finalCta.title}</h2>
          <p className="mt-3 text-black">{t.finalCta.text}</p>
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
