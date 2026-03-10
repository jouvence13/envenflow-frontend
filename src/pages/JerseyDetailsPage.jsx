import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Circle,
  Minus,
  Plus,
  RefreshCcw,
  Shirt
} from 'lucide-react';
import {
  formatPriceXof,
  getJerseyById,
  getSelectedJerseyId
} from '../data/jerseyFlow';

const sizeOptions = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
const textColors = ['#ffffff', '#000000', '#f97316', '#2563eb', '#dc2626'];
const positions = ['Haut', 'Centre', 'Bas'];
const CUSTOMIZATION_EXTRA = 3000;

export default function JerseyDetailsPage() {
  const jersey = useMemo(() => getJerseyById(getSelectedJerseyId()), []);
  const [mainIndex, setMainIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [customEnabled, setCustomEnabled] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customNumber, setCustomNumber] = useState('');
  const [textColor, setTextColor] = useState(textColors[0]);
  const [position, setPosition] = useState(positions[1]);
  const [quantity, setQuantity] = useState(1);
  const [orderFeedback, setOrderFeedback] = useState('');

  const isNumberValid = Number(customNumber) >= 1 && Number(customNumber) <= 99;
  const isCustomFormValid = !customEnabled || (customName.trim().length > 0 && isNumberValid);
  const canOrder = Boolean(selectedSize) && isCustomFormValid;

  const unitPrice = jersey.price + (customEnabled ? CUSTOMIZATION_EXTRA : 0);
  const totalPrice = unitPrice * quantity;

  const maxNameLength = 15;

  const moveImage = (direction) => {
    setMainIndex((previous) => {
      const count = jersey.images.length;
      return (previous + direction + count) % count;
    });
  };

  const resetCustomization = () => {
    setCustomName('');
    setCustomNumber('');
    setTextColor(textColors[0]);
    setPosition(positions[1]);
  };

  const handleOrder = () => {
    if (!canOrder) {
      return;
    }

    setOrderFeedback('Produit ajoute au panier avec succes.');
  };

  return (
    <main className="section-wrapper py-8">
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400 light:text-slate-600">
        <a href="/" className="transition hover:text-white light:hover:text-slate-900">
          Accueil
        </a>
        <span>/</span>
        <a href="/jerseys" className="transition hover:text-white light:hover:text-slate-900">
          Maillots
        </a>
        <span>/</span>
        <span className="font-semibold text-slate-200 light:text-slate-800">{jersey.name}</span>
      </div>

      <div className="mt-5 grid gap-6 xl:grid-cols-[1fr_430px]">
        <section className="space-y-4">
          <article className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 shadow-soft light:border-slate-200 light:bg-white">
            <img
              src={jersey.images[mainIndex]}
              alt={jersey.name}
              className="h-[420px] w-full object-cover sm:h-[520px]"
              loading="lazy"
            />

            <button
              type="button"
              onClick={() => moveImage(-1)}
              className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl border border-white/20 bg-slate-950/70 text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
              aria-label="Image precedente"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => moveImage(1)}
              className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl border border-white/20 bg-slate-950/70 text-white transition hover:bg-slate-900/90 light:border-slate-300 light:bg-white/90 light:text-slate-700"
              aria-label="Image suivante"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              {jersey.badges.map((badge) => (
                <span
                  key={badge}
                  className="rounded-full border border-white/20 bg-slate-950/70 px-3 py-1 text-xs font-semibold text-slate-100 light:border-slate-300 light:bg-white/90 light:text-slate-700"
                >
                  {badge}
                </span>
              ))}
            </div>
          </article>

          <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
            {jersey.images.map((image, index) => (
              <button
                key={image}
                type="button"
                onClick={() => setMainIndex(index)}
                className={`overflow-hidden rounded-xl border transition ${
                  mainIndex === index
                    ? 'border-brand-300/70'
                    : 'border-white/10 hover:border-white/25 light:border-slate-200 light:hover:border-slate-300'
                }`}
              >
                <img src={image} alt={`${jersey.name} ${index + 1}`} className="h-20 w-full object-cover" loading="lazy" />
              </button>
            ))}
          </div>
        </section>

        <aside className="space-y-4 rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-premium light:border-slate-200 light:bg-white">
          <button
            type="button"
            onClick={() => (window.location.href = '/jerseys')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:bg-slate-50 light:text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </button>

          <header>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">
              {jersey.brand} • {jersey.country}
            </p>
            <h1 className="mt-2 text-3xl font-bold text-white light:text-slate-900">{jersey.name}</h1>
          </header>

          <div className="flex items-end gap-2">
            {jersey.oldPrice ? (
              <p className="text-sm text-slate-400 line-through light:text-slate-500">
                {formatPriceXof(jersey.oldPrice)}
              </p>
            ) : null}
            <p className="text-2xl font-bold text-cyan-200 light:text-cyan-700">{formatPriceXof(jersey.price)}</p>
          </div>

          <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
            <h2 className="text-sm font-semibold text-white light:text-slate-900">Informations produit</h2>
            <div className="mt-3 space-y-2 text-sm text-slate-300 light:text-slate-600">
              <p className="flex items-center justify-between gap-3">
                <span>Couleur</span>
                <span className="font-semibold text-white light:text-slate-900">{jersey.color}</span>
              </p>
              <p className="flex items-center justify-between gap-3">
                <span>Matiere</span>
                <span className="font-semibold text-white light:text-slate-900">{jersey.material}</span>
              </p>
              <p className="flex items-center justify-between gap-3">
                <span>Stock disponible</span>
                <span className="font-semibold text-white light:text-slate-900">{jersey.stock} unites</span>
              </p>
            </div>
          </article>

          <section>
            <h2 className="text-sm font-semibold text-white light:text-slate-900">Taille *</h2>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {sizeOptions.map((size) => {
                const limited = jersey.limitedSizes.includes(size);

                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`relative inline-flex h-10 items-center justify-center rounded-xl border text-sm font-semibold transition ${
                      selectedSize === size
                        ? 'border-brand-300/70 bg-brand-500/20 text-brand-100 light:border-brand-300 light:bg-brand-100 light:text-brand-700'
                        : 'border-white/10 bg-white/[0.03] text-slate-200 hover:border-white/25 light:border-slate-200 light:bg-slate-50 light:text-slate-700'
                    }`}
                  >
                    {size}
                    {limited ? <Circle className="absolute right-1.5 top-1.5 h-2 w-2 fill-orange-400 text-orange-400" /> : null}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-slate-400 light:text-slate-500">
              Les tailles avec un point orange ont un stock limite
            </p>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white light:text-slate-900">Personnaliser ce maillot</h2>
                <p className="mt-1 text-xs text-slate-400 light:text-slate-500">Nom + numero sur le dos</p>
              </div>
              <span className="rounded-full border border-brand-300/40 bg-brand-500/20 px-2 py-1 text-xs font-semibold text-brand-100 light:border-brand-300 light:bg-brand-100 light:text-brand-700">
                +3 000 XOF
              </span>
            </div>

            <button
              type="button"
              onClick={() => setCustomEnabled((previous) => !previous)}
              className={`mt-3 inline-flex h-7 w-12 items-center rounded-full border p-1 transition ${
                customEnabled
                  ? 'border-brand-300/60 bg-brand-500/20 justify-end'
                  : 'border-white/15 bg-slate-950/60 justify-start light:border-slate-300 light:bg-white'
              }`}
              aria-pressed={customEnabled}
              aria-label="Activer personnalisation"
            >
              <span className="h-5 w-5 rounded-full bg-white" />
            </button>

            {customEnabled ? (
              <div className="mt-4 space-y-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-slate-300 light:text-slate-600">Nom</span>
                  <input
                    value={customName}
                    onChange={(event) => setCustomName(event.target.value.slice(0, maxNameLength))}
                    type="text"
                    placeholder="VOTRE NOM"
                    className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/65 px-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
                  />
                  <p className="mt-1 text-right text-[11px] text-slate-400 light:text-slate-500">
                    {customName.length}/{maxNameLength}
                  </p>
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-slate-300 light:text-slate-600">Numero</span>
                  <input
                    value={customNumber}
                    onChange={(event) => setCustomNumber(event.target.value.replace(/[^0-9]/g, '').slice(0, 2))}
                    type="text"
                    placeholder="1 a 99"
                    className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/65 px-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/35 light:border-slate-300 light:bg-white light:text-slate-800"
                  />
                </label>

                <div>
                  <p className="mb-1 text-xs font-medium text-slate-300 light:text-slate-600">Couleur du texte</p>
                  <div className="flex items-center gap-2">
                    {textColors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setTextColor(color)}
                        className={`h-8 w-8 rounded-full border-2 transition ${
                          textColor === color
                            ? 'border-brand-300 scale-110'
                            : 'border-white/20 hover:border-white/40 light:border-slate-300'
                        }`}
                        style={{ backgroundColor: color }}
                        aria-label={`Couleur ${color}`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1 text-xs font-medium text-slate-300 light:text-slate-600">Position</p>
                  <div className="grid grid-cols-3 gap-2">
                    {positions.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setPosition(item)}
                        className={`h-9 rounded-xl border text-xs font-semibold transition ${
                          position === item
                            ? 'border-brand-300/70 bg-brand-500/20 text-brand-100 light:border-brand-300 light:bg-brand-100 light:text-brand-700'
                            : 'border-white/10 bg-white/[0.03] text-slate-200 hover:border-white/25 light:border-slate-200 light:bg-white light:text-slate-700'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={resetCustomization}
                  className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs font-semibold text-slate-300 transition hover:border-white/25 hover:text-white light:border-slate-300 light:bg-white light:text-slate-700"
                >
                  <RefreshCcw className="h-3.5 w-3.5" />
                  Reinitialiser
                </button>
              </div>
            ) : null}
          </section>

          <section>
            <p className="text-sm font-semibold text-white light:text-slate-900">Quantite</p>
            <div className="mt-2 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/65 px-2 py-1.5 light:border-slate-200 light:bg-white">
              <button
                type="button"
                onClick={() => setQuantity((previous) => Math.max(1, previous - 1))}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-7 text-center text-sm font-semibold text-white light:text-slate-900">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((previous) => Math.min(99, previous + 1))}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition hover:border-white/25 hover:bg-white/10 light:border-slate-300 light:text-slate-700 light:hover:bg-slate-100"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>

          <button
            type="button"
            onClick={handleOrder}
            disabled={!canOrder}
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Commander • {formatPriceXof(totalPrice)}
          </button>

          {orderFeedback ? (
            <p className="rounded-xl border border-emerald-300/35 bg-emerald-500/10 p-3 text-xs text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
              {orderFeedback}
            </p>
          ) : null}

          {!canOrder ? (
            <p className="text-xs text-slate-400 light:text-slate-500">
              Selectionnez une taille et completez les champs requis pour commander.
            </p>
          ) : null}

          <p className="inline-flex items-center gap-2 text-xs text-slate-400 light:text-slate-500">
            <Shirt className="h-4 w-4" />
            Personnalisation en atelier certifie Evenflow.
          </p>
        </aside>
      </div>
    </main>
  );
}
