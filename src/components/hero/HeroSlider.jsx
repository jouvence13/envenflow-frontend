import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, PlayCircle } from 'lucide-react';
import Button from '../ui/Button';

export default function HeroSlider({ slides, language }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartXRef = useRef(null);
  const touchStartYRef = useRef(null);

  const slideCount = slides.length;

  useEffect(() => {
    if (!slideCount) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, 6000);

    return () => {
      window.clearInterval(timer);
    };
  }, [slideCount]);

  if (!slideCount) {
    return null;
  }

  const prevSlide = () => {
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % slideCount);
  };

  const onTouchStart = (event) => {
    const touch = event.touches[0];
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
  };

  const onTouchEnd = (event) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) {
      return;
    }

    const touch = event.changedTouches[0];
    const deltaX = touchStartXRef.current - touch.clientX;
    const deltaY = touchStartYRef.current - touch.clientY;

    touchStartXRef.current = null;
    touchStartYRef.current = null;

    const swipeThreshold = 50;
    const isHorizontalSwipe = Math.abs(deltaX) > Math.abs(deltaY);

    if (!isHorizontalSwipe || Math.abs(deltaX) < swipeThreshold) {
      return;
    }

    if (deltaX > 0) {
      nextSlide();
    } else {
      prevSlide();
    }
  };

  return (
    <section className="w-full">
      <div
        className="relative isolate h-[calc(100svh-5rem)] overflow-hidden border-y border-white/10 max-h-[920px]"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        style={{ touchAction: 'pan-y' }}
      >
        {slides.map((slide, index) => {
          const active = index === activeIndex;

          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-all duration-700 ${
                active ? 'opacity-100 scale-100' : 'pointer-events-none opacity-0 scale-[1.02]'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.title[language]}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/70 to-slate-900/40" />
            </div>
          );
        })}

        <div className="absolute inset-0 flex items-end md:items-center">
          <div className="mx-auto w-full max-w-7xl px-6 pb-24 pt-8 sm:px-12 md:px-20 md:pb-20 lg:px-24">
            <div className="relative z-10 max-w-3xl">
              <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-300/40 bg-brand-500/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-100">
                <PlayCircle className="h-3.5 w-3.5" />
                {slides[activeIndex].badge[language]}
              </span>
              <h1 className="text-3xl font-bold leading-tight text-white md:text-5xl lg:text-6xl">
                {slides[activeIndex].title[language]}
              </h1>
              <p className="mt-4 max-w-2xl text-sm text-slate-200 md:text-base">
                {slides[activeIndex].description[language]}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button
                  size="lg"
                  className="bg-red-600 hover:bg-red-700 focus-visible:ring-red-300"
                >
                  {slides[activeIndex].primaryCta[language]}
                </Button>
                <Button size="lg" variant="secondary">
                  {slides[activeIndex].secondaryCta[language]}
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-y-0 left-0 right-0 z-20 flex items-center justify-between px-2 sm:px-4 md:px-6 lg:px-8">
          <button
            type="button"
            onClick={prevSlide}
            className="pointer-events-auto hidden h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-slate-900/55 text-white transition hover:bg-slate-900/80 md:inline-flex md:h-11 md:w-11"
            aria-label="Previous slide"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            className="pointer-events-auto hidden h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-slate-900/55 text-white transition hover:bg-slate-900/80 md:inline-flex md:h-11 md:w-11"
            aria-label="Next slide"
          >
            <ArrowRight className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/20 bg-slate-900/45 px-3 py-2 backdrop-blur-sm">
          {slides.map((slide, index) => {
            const active = index === activeIndex;

            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`h-2.5 rounded-full transition-all ${
                  active ? 'w-8 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/70'
                }`}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={active}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
