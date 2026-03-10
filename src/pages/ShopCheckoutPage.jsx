import { useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  Home,
  Loader2,
  LocateFixed,
  Mail,
  MapPin,
  PackageCheck,
  Pencil,
  Phone,
  Store,
  Truck,
  UserRound
} from 'lucide-react';
import {
  createOrderCards,
  formatPriceXof,
  getCheckoutItems,
  groupItemsByStore,
  saveOrders
} from '../data/shopFlow';

const checkoutSteps = [
  { id: 1, label: 'Contact', icon: UserRound },
  { id: 2, label: 'Livraison', icon: Truck },
  { id: 3, label: 'Resume', icon: FileText },
  { id: 4, label: 'Paiement', icon: CreditCard }
];

const gpsLocations = [
  { city: 'Cotonou', country: 'Benin', lat: 6.3703, lng: 2.3912, x: 0.62, y: 0.64 },
  { city: 'Porto-Novo', country: 'Benin', lat: 6.4969, lng: 2.6289, x: 0.75, y: 0.58 },
  { city: 'Lome', country: 'Togo', lat: 6.1319, lng: 1.2228, x: 0.35, y: 0.68 }
];

const deliveryModes = [
  {
    id: 'domicile',
    title: 'A domicile',
    subtitle: 'Livraison a votre adresse',
    icon: Home,
    fee: 1000
  },
  {
    id: 'retrait',
    title: 'Retrait',
    subtitle: 'Retrait en boutique partenaire',
    icon: PackageCheck,
    fee: 0
  },
  {
    id: 'gps',
    title: 'Point GPS',
    subtitle: 'Selection directe sur carte',
    icon: LocateFixed,
    fee: 1500
  }
];

const paymentMethods = [
  { id: 'mtn-momo', label: 'MTN MoMo', hint: 'Instant' },
  { id: 'moov-money', label: 'Moov Money', hint: 'Instant' },
  { id: 'wave', label: 'Wave', hint: 'Sans frais' },
  { id: 'card-visa', label: 'Visa', hint: 'Carte bancaire' },
  { id: 'card-mastercard', label: 'Mastercard', hint: 'Carte bancaire' },
  { id: 'bank-transfer', label: 'Virement', hint: '2-5 min' }
];

function SummaryLine({ label, value, strong = false }) {
  return (
    <p
      className={`flex items-center justify-between text-sm ${
        strong ? 'font-semibold text-white light:text-slate-900' : 'text-slate-300 light:text-slate-600'
      }`}
    >
      <span>{label}</span>
      <span>{value}</span>
    </p>
  );
}

function StepProgress({ currentStep, onStepChange }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-4 shadow-soft light:border-slate-200 light:bg-white sm:p-5">
      <div className="grid gap-2 md:grid-cols-4">
        {checkoutSteps.map((step) => {
          const Icon = step.icon;
          const isDone = currentStep > step.id;
          const isActive = currentStep === step.id;

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onStepChange(step.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition ${
                isActive
                  ? 'border-blue-300/55 bg-blue-500/18 text-blue-100 light:border-blue-300 light:bg-blue-100 light:text-blue-700'
                  : isDone
                    ? 'border-emerald-300/45 bg-emerald-500/14 text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700'
                    : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 light:border-slate-200 light:bg-slate-50 light:text-slate-700'
              }`}
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-current/30">
                {isDone ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
              </span>
              <span className="font-semibold">{step.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10 light:bg-slate-200">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500"
          style={{ width: `${((currentStep - 1) / (checkoutSteps.length - 1)) * 100}%` }}
        />
      </div>
    </section>
  );
}

function ContactInput({ label, value, onChange, icon: Icon, type = 'text', placeholder, error }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-300 light:text-slate-600">
        {label}
      </span>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          <Icon className="h-4 w-4" />
        </span>
        <input
          value={value}
          onChange={onChange}
          type={type}
          placeholder={placeholder}
          className={`h-11 w-full rounded-xl border bg-slate-950/60 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:ring-2 light:bg-white light:text-slate-800 ${
            error
              ? 'border-rose-400/60 focus:border-rose-300 focus:ring-rose-400/35 light:border-rose-300'
              : 'border-white/10 focus:border-blue-300/60 focus:ring-blue-400/30 light:border-slate-300'
          }`}
        />
      </div>
    </label>
  );
}

function CartSummaryPanel({ checkoutItems, subtotal, deliveryFee, total }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-premium light:border-slate-200 light:bg-white">
      <h2 className="text-xl font-bold text-white light:text-slate-900">Resume panier</h2>

      <div className="mt-4 space-y-3">
        {checkoutItems.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 light:border-slate-200 light:bg-slate-50"
          >
            <div className="flex items-center gap-3">
              <img
                src={item.image}
                alt={item.name}
                className="h-16 w-16 rounded-xl object-cover"
                loading="lazy"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400 light:text-slate-500">
                  {item.store}
                </p>
                <p className="truncate text-sm font-semibold text-white light:text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-400 light:text-slate-500">Quantite: {item.quantity}</p>
              </div>
            </div>

            <div className="mt-2 space-y-1">
              <SummaryLine label="Prix" value={formatPriceXof(item.price)} />
              <SummaryLine label="Total" value={formatPriceXof(item.price * item.quantity)} strong />
            </div>
          </article>
        ))}
      </div>

      <div className="mt-4 space-y-2 rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
        <SummaryLine label="Sous-total" value={formatPriceXof(subtotal)} />
        <SummaryLine label="Livraison" value={deliveryFee === 0 ? 'Gratuite' : formatPriceXof(deliveryFee)} />
        <p className="border-t border-white/10 pt-2 light:border-slate-200">
          <SummaryLine label="Total" value={formatPriceXof(total)} strong />
        </p>
      </div>
    </section>
  );
}

export default function ShopCheckoutPage() {
  const checkoutItems = useMemo(() => getCheckoutItems(), []);
  const storeGroups = useMemo(() => groupItemsByStore(checkoutItems), [checkoutItems]);
  const subtotal = useMemo(
    () => checkoutItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [checkoutItems]
  );

  const [currentStep, setCurrentStep] = useState(1);
  const [contact, setContact] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: ''
  });
  const [showContactErrors, setShowContactErrors] = useState(false);

  const [deliveryMode, setDeliveryMode] = useState('domicile');
  const [locationQuery, setLocationQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [mapMarker, setMapMarker] = useState(null);

  const [confirmingOrder, setConfirmingOrder] = useState(false);
  const [storeOrders, setStoreOrders] = useState([]);
  const [payingOrderId, setPayingOrderId] = useState('');
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState(paymentMethods[0].id);
  const paymentMethodsRef = useRef(null);

  const selectedDelivery = deliveryModes.find((mode) => mode.id === deliveryMode) || deliveryModes[0];
  const requiresGpsPoint = deliveryMode === 'gps';
  const canContinueFromDelivery = !requiresGpsPoint || Boolean(selectedLocation);
  const deliveryFee = canContinueFromDelivery ? selectedDelivery.fee : 0;
  const total = subtotal + deliveryFee;

  const contactIsValid =
    contact.firstName.trim().length > 0 &&
    contact.lastName.trim().length > 0 &&
    contact.email.trim().length > 0 &&
    contact.phone.trim().length > 0;

  const matchingGpsLocations = useMemo(() => {
    if (!locationQuery.trim()) {
      return gpsLocations;
    }

    const query = locationQuery.toLowerCase();
    return gpsLocations.filter(
      (location) =>
        location.city.toLowerCase().includes(query) ||
        location.country.toLowerCase().includes(query)
    );
  }, [locationQuery]);

  const deliverySummaryLabel =
    deliveryMode === 'domicile'
      ? 'A domicile'
      : deliveryMode === 'retrait'
        ? 'Retrait boutique'
        : selectedLocation
          ? `${selectedLocation.city}, ${selectedLocation.country}`
          : 'Point GPS non selectionne';

  const selectedPaymentMethod =
    paymentMethods.find((method) => method.id === selectedPaymentMethodId) || paymentMethods[0];

  const moveToStep = (targetStep) => {
    if (targetStep < 1 || targetStep > 4) {
      return;
    }

    if (targetStep > currentStep) {
      if (currentStep === 1 && !contactIsValid) {
        setShowContactErrors(true);
        return;
      }

      if (currentStep === 2 && !canContinueFromDelivery) {
        return;
      }
    }

    setCurrentStep(targetStep);
  };

  const handleContactContinue = () => {
    if (!contactIsValid) {
      setShowContactErrors(true);
      return;
    }

    setCurrentStep(2);
  };

  const handleMapClick = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    const y = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);

    const lat = Number((5.8 + (1 - y) * 3.8).toFixed(5));
    const lng = Number((0.8 + x * 2.2).toFixed(5));

    setMapMarker({ x, y, lat, lng });
    setSelectedLocation({
      city: 'Point GPS',
      country: 'Benin',
      lat,
      lng
    });
  };

  const selectPresetLocation = (location) => {
    setSelectedLocation(location);
    setMapMarker({ x: location.x, y: location.y, lat: location.lat, lng: location.lng });
    setLocationQuery(`${location.city}, ${location.country}`);
  };

  const confirmOrder = () => {
    setConfirmingOrder(true);

    window.setTimeout(() => {
      const storeCount = Math.max(1, storeGroups.length);
      const baseShare = Math.floor(deliveryFee / storeCount);
      const remainder = deliveryFee - baseShare * storeCount;

      const createdOrders = createOrderCards(storeGroups).map((order, index) => ({
        ...order,
        total: order.total + baseShare + (index === 0 ? remainder : 0)
      }));

      saveOrders(createdOrders);
      setStoreOrders(createdOrders);
      setConfirmingOrder(false);
      setCurrentStep(4);
    }, 900);
  };

  const payOrder = (orderId) => {
    setPayingOrderId(orderId);
    window.setTimeout(() => setPayingOrderId(''), 1100);
  };

  const scrollPaymentMethods = (direction) => {
    const node = paymentMethodsRef.current;

    if (!node) {
      return;
    }

    node.scrollBy({ left: direction * 220, behavior: 'smooth' });
  };

  return (
    <main className="section-wrapper py-8">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#071329] via-[#0a1a3e] to-[#0d1135] p-6 shadow-[0_24px_64px_-30px_rgba(2,6,23,0.92)] light:border-slate-200 light:bg-white sm:p-8">
        <div className="pointer-events-none absolute -left-20 top-0 h-56 w-56 rounded-full bg-blue-500/16 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-56 w-56 rounded-full bg-cyan-500/18 blur-3xl" aria-hidden="true" />

        <div className="relative z-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">Envenflox checkout</p>
          <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Finalisation de commande</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300/90 sm:text-base">
            Contact, livraison, resume puis paiement en 4 etapes.
          </p>
        </div>
      </section>

      <div className="mt-6 space-y-6">
        <StepProgress currentStep={currentStep} onStepChange={moveToStep} />

        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-soft light:border-slate-200 light:bg-white sm:p-6">
            <div key={currentStep} className="checkout-step-enter space-y-4">
              {currentStep === 1 ? (
                <>
                  <header>
                    <h2 className="text-2xl font-bold text-white light:text-slate-900">Etape 1 - Contact</h2>
                    <p className="mt-1 text-sm muted-text">Renseigne prenom, nom, email et telephone.</p>
                  </header>

                  <div className="grid gap-3 md:grid-cols-2">
                    <ContactInput
                      label="Prenom"
                      value={contact.firstName}
                      onChange={(event) =>
                        setContact((previous) => ({ ...previous, firstName: event.target.value }))
                      }
                      icon={UserRound}
                      placeholder="Aminata"
                      error={showContactErrors && !contact.firstName.trim()}
                    />
                    <ContactInput
                      label="Nom"
                      value={contact.lastName}
                      onChange={(event) =>
                        setContact((previous) => ({ ...previous, lastName: event.target.value }))
                      }
                      icon={UserRound}
                      placeholder="Doe"
                      error={showContactErrors && !contact.lastName.trim()}
                    />
                    <ContactInput
                      label="Email"
                      value={contact.email}
                      onChange={(event) =>
                        setContact((previous) => ({ ...previous, email: event.target.value }))
                      }
                      icon={Mail}
                      type="email"
                      placeholder="contact@email.com"
                      error={showContactErrors && !contact.email.trim()}
                    />
                    <ContactInput
                      label="Telephone"
                      value={contact.phone}
                      onChange={(event) =>
                        setContact((previous) => ({ ...previous, phone: event.target.value }))
                      }
                      icon={Phone}
                      type="tel"
                      placeholder="+229 01 00 00 00 00"
                      error={showContactErrors && !contact.phone.trim()}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleContactContinue}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white transition hover:bg-blue-500"
                  >
                    Continuer
                  </button>
                </>
              ) : null}

              {currentStep === 2 ? (
                <>
                  <header>
                    <h2 className="text-2xl font-bold text-white light:text-slate-900">Etape 2 - Livraison</h2>
                    <p className="mt-1 text-sm muted-text">Choisis A domicile, Retrait ou Point GPS.</p>
                  </header>

                  <div className="grid gap-3 md:grid-cols-3">
                    {deliveryModes.map((mode) => {
                      const Icon = mode.icon;

                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setDeliveryMode(mode.id)}
                          className={`rounded-2xl border p-4 text-left transition ${
                            deliveryMode === mode.id
                              ? 'border-blue-300/60 bg-blue-500/16'
                              : 'border-white/10 bg-white/[0.03] hover:border-white/25 light:border-slate-200 light:bg-slate-50 light:hover:border-slate-300'
                          }`}
                        >
                          <p className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-slate-950/50 light:border-slate-300 light:bg-white">
                            <Icon className="h-4 w-4 text-blue-300 light:text-blue-600" />
                          </p>
                          <h3 className="mt-3 text-sm font-bold text-white light:text-slate-900">{mode.title}</h3>
                          <p className="mt-1 text-xs text-slate-400 light:text-slate-500">{mode.subtitle}</p>
                        </button>
                      );
                    })}
                  </div>

                  {deliveryMode === 'gps' ? (
                    <section className="space-y-3 rounded-2xl border border-blue-300/30 bg-blue-500/12 p-4 light:border-blue-300 light:bg-blue-100/50">
                      <label className="block">
                        <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-blue-100 light:text-blue-700">
                          Recherche de position
                        </span>
                        <input
                          value={locationQuery}
                          onChange={(event) => setLocationQuery(event.target.value)}
                          type="search"
                          placeholder="Cotonou, Porto-Novo, Lome..."
                          className="h-10 w-full rounded-xl border border-blue-200/30 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 focus:border-blue-300/70 focus:ring-2 focus:ring-blue-400/35 light:border-blue-300 light:bg-white light:text-slate-800"
                        />
                      </label>

                      <div className="flex flex-wrap gap-2">
                        {matchingGpsLocations.map((location) => (
                          <button
                            key={`${location.city}-${location.country}`}
                            type="button"
                            onClick={() => selectPresetLocation(location)}
                            className="rounded-full border border-blue-200/35 bg-blue-500/18 px-3 py-1 text-xs font-semibold text-blue-100 transition hover:bg-blue-500/30 light:border-blue-300 light:bg-blue-200 light:text-blue-700"
                          >
                            {location.city}
                          </button>
                        ))}
                      </div>

                      <div
                        role="button"
                        tabIndex={0}
                        onClick={handleMapClick}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                          }
                        }}
                        className="relative h-64 overflow-hidden rounded-2xl border border-blue-200/35 bg-[#101a33]"
                      >
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(59,130,246,0.22),transparent_36%),radial-gradient(circle_at_75%_80%,rgba(6,182,212,0.2),transparent_42%)]" />
                        <div
                          className="absolute inset-0 opacity-30"
                          style={{
                            backgroundImage:
                              'linear-gradient(rgba(148,163,184,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.18) 1px, transparent 1px)',
                            backgroundSize: '30px 30px'
                          }}
                        />

                        {mapMarker ? (
                          <span
                            className="absolute inline-flex h-5 w-5 -translate-x-1/2 -translate-y-full items-center justify-center"
                            style={{ left: `${mapMarker.x * 100}%`, top: `${mapMarker.y * 100}%` }}
                          >
                            <span className="absolute h-5 w-5 rounded-full bg-blue-400/35 animate-ping" />
                            <MapPin className="relative h-5 w-5 text-blue-100" />
                          </span>
                        ) : null}
                      </div>

                      {selectedLocation ? (
                        <article className="rounded-2xl border border-emerald-300/35 bg-emerald-500/12 p-3 text-sm text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
                          <p className="font-semibold">Position selectionnee</p>
                          <p className="mt-1">City: {selectedLocation.city}</p>
                          <p>Country: {selectedLocation.country}</p>
                          <p>Latitude: {selectedLocation.lat}</p>
                          <p>Longitude: {selectedLocation.lng}</p>
                        </article>
                      ) : (
                        <p className="text-xs text-blue-100/85 light:text-blue-700">
                          Selectionne un point sur la carte pour continuer.
                        </p>
                      )}
                    </section>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => moveToStep(3)}
                    disabled={!canContinueFromDelivery}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Continuer
                  </button>
                </>
              ) : null}

              {currentStep === 3 ? (
                <>
                  <header>
                    <h2 className="text-2xl font-bold text-white light:text-slate-900">Etape 3 - Resume</h2>
                    <p className="mt-1 text-sm muted-text">Verifie les informations et confirme.</p>
                  </header>

                  <div className="space-y-3">
                    <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
                      <div className="flex items-center justify-between gap-3">
                        <p className="inline-flex items-center gap-2 text-sm font-semibold text-white light:text-slate-900">
                          <UserRound className="h-4 w-4 text-blue-300 light:text-blue-600" />
                          Contact
                        </p>
                        <button
                          type="button"
                          onClick={() => setCurrentStep(1)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-300 transition hover:text-blue-200 light:text-blue-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Modifier
                        </button>
                      </div>
                      <p className="mt-2 text-sm text-slate-300 light:text-slate-600">
                        {contact.firstName} {contact.lastName}
                      </p>
                      <p className="text-sm text-slate-300 light:text-slate-600">{contact.email}</p>
                      <p className="text-sm text-slate-300 light:text-slate-600">{contact.phone}</p>
                    </article>

                    <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
                      <div className="flex items-center justify-between gap-3">
                        <p className="inline-flex items-center gap-2 text-sm font-semibold text-white light:text-slate-900">
                          <Truck className="h-4 w-4 text-blue-300 light:text-blue-600" />
                          Delivery
                        </p>
                        <button
                          type="button"
                          onClick={() => setCurrentStep(2)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-300 transition hover:text-blue-200 light:text-blue-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Modifier
                        </button>
                      </div>
                      <p className="mt-2 text-sm text-slate-300 light:text-slate-600">{deliverySummaryLabel}</p>
                      <p className="text-sm text-slate-300 light:text-slate-600">
                        Frais: {deliveryFee === 0 ? 'Gratuits' : formatPriceXof(deliveryFee)}
                      </p>
                    </article>

                    <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
                      <div className="flex items-center justify-between gap-3">
                        <p className="inline-flex items-center gap-2 text-sm font-semibold text-white light:text-slate-900">
                          <Store className="h-4 w-4 text-blue-300 light:text-blue-600" />
                          Products
                        </p>
                        <button
                          type="button"
                          onClick={() => (window.location.href = '/shop')}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-300 transition hover:text-blue-200 light:text-blue-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Modifier
                        </button>
                      </div>

                      <div className="mt-3 space-y-3">
                        {storeGroups.map((group) => (
                          <div key={group.store} className="rounded-xl border border-white/10 p-3 light:border-slate-300">
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400 light:text-slate-500">
                              {group.store}
                            </p>

                            <div className="mt-2 space-y-2">
                              {group.items.map((item) => (
                                <article key={item.id} className="flex items-center gap-3 rounded-xl bg-slate-950/35 p-2.5 light:bg-white">
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="h-14 w-14 rounded-lg object-cover"
                                    loading="lazy"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-white light:text-slate-900">
                                      {item.name}
                                    </p>
                                    <p className="text-xs text-slate-400 light:text-slate-500">
                                      Qte: {item.quantity} | Prix: {formatPriceXof(item.price)}
                                    </p>
                                  </div>
                                  <p className="text-sm font-semibold text-white light:text-slate-900">
                                    {formatPriceXof(item.price * item.quantity)}
                                  </p>
                                </article>
                              ))}
                            </div>

                            <p className="mt-2 text-right text-sm font-semibold text-cyan-200 light:text-cyan-700">
                              Sous-total: {formatPriceXof(group.subtotal)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </article>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(2)}
                      className="inline-flex h-11 items-center justify-center rounded-xl border border-white/15 bg-white/[0.03] px-6 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/[0.08] light:border-slate-300 light:bg-slate-50 light:text-slate-700"
                    >
                      Retour
                    </button>
                    <button
                      type="button"
                      onClick={confirmOrder}
                      disabled={confirmingOrder}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {confirmingOrder ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                      {confirmingOrder ? 'Confirmation...' : 'Confirmer'}
                    </button>
                  </div>
                </>
              ) : null}

              {currentStep === 4 ? (
                <>
                  <article className="rounded-2xl border border-emerald-300/35 bg-emerald-500/12 p-5 text-center light:border-emerald-300 light:bg-emerald-100">
                    <p className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-emerald-300/40 bg-emerald-500/20 text-emerald-100 light:border-emerald-300 light:bg-white light:text-emerald-700">
                      <CheckCircle2 className="h-6 w-6" />
                    </p>
                    <h2 className="mt-3 text-2xl font-bold text-white light:text-emerald-800">Commande confirmee</h2>
                    <p className="mt-1 text-sm text-emerald-100/90 light:text-emerald-700">
                      Finalisez le paiement pour chaque boutique.
                    </p>
                  </article>

                  <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white light:text-slate-900">Modes de paiement</p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => scrollPaymentMethods(-1)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.03] text-slate-200 transition hover:border-white/30 hover:bg-white/[0.1] light:border-slate-300 light:bg-white light:text-slate-700"
                          aria-label="Defiler a gauche"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollPaymentMethods(1)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.03] text-slate-200 transition hover:border-white/30 hover:bg-white/[0.1] light:border-slate-300 light:bg-white light:text-slate-700"
                          aria-label="Defiler a droite"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div
                      ref={paymentMethodsRef}
                      className="payment-methods-scroll mt-3 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1"
                    >
                      {paymentMethods.map((method) => {
                        const active = selectedPaymentMethodId === method.id;

                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => setSelectedPaymentMethodId(method.id)}
                            className={`min-w-[170px] snap-start rounded-xl border px-3 py-2 text-left transition ${
                              active
                                ? 'border-blue-300/60 bg-blue-500/16'
                                : 'border-white/10 bg-white/[0.03] hover:border-white/30 light:border-slate-300 light:bg-white'
                            }`}
                          >
                            <p className="text-sm font-semibold text-white light:text-slate-900">{method.label}</p>
                            <p className="text-xs text-slate-400 light:text-slate-500">{method.hint}</p>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <div className="space-y-3">
                    {storeOrders.map((order) => (
                      <article
                        key={order.id}
                        className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50"
                      >
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">
                          {order.store}
                        </p>
                        <p className="mt-2 text-sm text-slate-300 light:text-slate-600">Reference: {order.reference}</p>
                        <p className="mt-1 inline-flex items-center gap-2 text-sm text-slate-300 light:text-slate-600">
                          Statut:
                          <span className="rounded-full border border-amber-300/35 bg-amber-500/20 px-2 py-0.5 text-xs font-semibold text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700">
                            {order.status}
                          </span>
                        </p>
                        <p className="mt-3 text-lg font-bold text-white light:text-slate-900">Total: {formatPriceXof(order.total)}</p>

                        <button
                          type="button"
                          onClick={() => payOrder(order.id)}
                          className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-500"
                        >
                          {payingOrderId === order.id ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                          {payingOrderId === order.id
                            ? 'Redirection paiement...'
                            : `Payer ${formatPriceXof(order.total)} via ${selectedPaymentMethod.label}`}
                        </button>
                      </article>
                    ))}
                  </div>

                  <a
                    href="/orders"
                    className="inline-flex w-full items-center justify-center text-sm font-semibold text-blue-300 transition hover:text-blue-200 light:text-blue-700"
                  >
                    Voir mes commandes
                  </a>
                </>
              ) : null}
            </div>
          </section>

          <aside className="xl:sticky xl:top-24 xl:h-fit">
            <CartSummaryPanel
              checkoutItems={checkoutItems}
              subtotal={subtotal}
              deliveryFee={deliveryFee}
              total={total}
            />
          </aside>
        </div>
      </div>
    </main>
  );
}
