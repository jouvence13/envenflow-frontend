import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  CreditCard,
  Mail,
  MapPin,
  Radio,
  ShieldCheck,
  Smartphone
} from 'lucide-react';
import {
  CHECKOUT_STORAGE_KEY,
  buildDefaultBooking,
  formatXof,
  readStoredCheckout
} from '../data/bookingFlow';

function getInitialCheckoutData() {
  const storedCheckout = readStoredCheckout();

  if (storedCheckout) {
    return storedCheckout;
  }

  const fallbackBooking = buildDefaultBooking();
  const selectedTickets = fallbackBooking.tickets.filter((ticket) => ticket.quantity > 0);
  const subtotal = selectedTickets.reduce((sum, ticket) => sum + ticket.price * ticket.quantity, 0);

  return {
    orderNumber: `ORD-${Date.now()}-GGQQT`,
    event: fallbackBooking.event,
    tickets: selectedTickets,
    buyer: {
      firstName: 'Jouvence',
      lastName: 'AKODE',
      email: 'spaceweb1997@gmail.com',
      phone: '+229 01 97 35 11 28'
    },
    subtotal,
    discount: 0,
    total: subtotal,
    promoCode: ''
  };
}

const paymentMethods = [
  {
    id: 'card',
    title: 'Carte bancaire',
    description: 'Paiement securise par carte',
    meta: 'Visa - Mastercard',
    icon: CreditCard,
    recommended: false
  },
  {
    id: 'mobile-money',
    title: 'Mobile Money',
    description: 'MTN MoMo - Orange Money - Moov Money',
    meta: 'Validation via operateur mobile',
    icon: Smartphone,
    recommended: false
  },
  {
    id: 'mobile-direct',
    title: 'Mobile Money Direct',
    description: 'Paiement direct - confirmation instantanee sur votre telephone',
    meta: 'Recommande',
    icon: Radio,
    recommended: true
  }
];

function formatTimer(seconds) {
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function PaymentPage() {
  const checkoutData = useMemo(() => getInitialCheckoutData(), []);
  const [timeLeft, setTimeLeft] = useState(9 * 60 + 36);
  const [selectedMethod, setSelectedMethod] = useState('mobile-direct');
  const [checks, setChecks] = useState({
    spelling: false,
    inbox: false,
    receivable: false
  });
  const [paymentDone, setPaymentDone] = useState(false);

  const fullName = `${checkoutData.buyer.firstName} ${checkoutData.buyer.lastName}`.trim();
  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const isExpired = timeLeft <= 0;
  const isEmailValidated = checks.spelling && checks.inbox && checks.receivable;
  const canPay = !isExpired && isEmailValidated && Boolean(selectedMethod);

  useEffect(() => {
    if (isExpired) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setTimeLeft((previous) => {
        if (previous <= 1) {
          window.clearInterval(intervalId);
          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isExpired]);

  const handleCheckbox = (key) => {
    setChecks((previous) => ({ ...previous, [key]: !previous[key] }));
  };

  const handlePay = () => {
    if (!canPay) {
      return;
    }

    setPaymentDone(true);
    window.localStorage.removeItem(CHECKOUT_STORAGE_KEY);
  };

  return (
    <main className="section-wrapper py-8">
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => (window.location.href = '/checkout')}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:text-white light:border-slate-300 light:bg-white light:text-slate-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <h1 className="text-3xl font-bold text-white light:text-slate-900">Paiement</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <section
            className={`rounded-3xl border p-5 shadow-soft transition ${
              isExpired
                ? 'border-rose-400/50 bg-rose-500/10'
                : 'border-amber-300/50 bg-amber-500/10'
            }`}
          >
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-amber-100 light:text-amber-700">
              <Clock3 className={`h-4 w-4 ${timeLeft < 120 ? 'animate-pulse' : ''}`} />
              {isExpired ? 'Votre session de paiement a expire' : `Temps restant : ${formatTimer(timeLeft)}`}
            </p>
            {!isExpired ? (
              <p className="mt-1 text-sm text-amber-200/85 light:text-amber-700">
                Completez votre paiement avant l'expiration
              </p>
            ) : null}
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white">
            <h2 className="text-xl font-bold text-white light:text-slate-900">Recapitulatif de la commande</h2>

            <article className="mt-4 rounded-2xl border border-white/8 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
              <h3 className="text-base font-bold text-white light:text-slate-900">{checkoutData.event.title}</h3>
              <p className="mt-2 text-sm text-slate-300 light:text-slate-600">{checkoutData.event.date}</p>
              <p className="mt-1 flex items-center gap-2 text-sm text-slate-300 light:text-slate-600">
                <MapPin className="h-4 w-4 text-brand-300 light:text-brand-600" />
                {checkoutData.event.location}
              </p>
            </article>

            <div className="mt-4 space-y-2 text-sm text-slate-300 light:text-slate-600">
              {checkoutData.tickets.map((ticket) => (
                <div key={ticket.id} className="flex items-start justify-between gap-3">
                  <p>{ticket.title} x {ticket.quantity}</p>
                  <p className="font-semibold text-white light:text-slate-900">{formatXof(ticket.price * ticket.quantity)}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-white/10 pt-4 light:border-slate-200">
              <p className="flex items-center justify-between text-base font-bold text-white light:text-slate-900">
                <span>Total</span>
                <span>{formatXof(checkoutData.total)}</span>
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white">
            <h2 className="text-xl font-bold text-white light:text-slate-900">Beneficiaire du billet</h2>
            <article className="mt-4 rounded-2xl border border-white/8 bg-white/[0.04] p-4 light:border-slate-200 light:bg-slate-50">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-500/25 text-sm font-bold text-white light:bg-brand-100 light:text-brand-700">
                  {initials || 'UE'}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white light:text-slate-900">{fullName || 'Utilisateur Evenflow'}</p>
                  <p className="mt-1 inline-flex items-center gap-2 text-xs text-slate-300 light:text-slate-600">
                    <Mail className="h-3.5 w-3.5 text-brand-300 light:text-brand-600" />
                    {checkoutData.buyer.email}
                  </p>
                </div>
              </div>
            </article>
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white">
            <h2 className="text-xl font-bold text-white light:text-slate-900">Verification de l'adresse email</h2>
            <p className="mt-1 text-sm muted-text">Vos billets seront envoyes uniquement a cette adresse.</p>
            <p className="mt-2 text-sm font-semibold text-brand-200 light:text-brand-700">{checkoutData.buyer.email}</p>

            <div className="mt-4 space-y-2 text-sm">
              <label className="flex items-start gap-2 text-slate-300 light:text-slate-600">
                <input
                  type="checkbox"
                  checked={checks.spelling}
                  onChange={() => handleCheckbox('spelling')}
                  className="mt-0.5 h-4 w-4 rounded border-white/25 bg-slate-950/60 text-brand-500 focus:ring-brand-400"
                />
                L'adresse email est correctement orthographiee
              </label>
              <label className="flex items-start gap-2 text-slate-300 light:text-slate-600">
                <input
                  type="checkbox"
                  checked={checks.inbox}
                  onChange={() => handleCheckbox('inbox')}
                  className="mt-0.5 h-4 w-4 rounded border-white/25 bg-slate-950/60 text-brand-500 focus:ring-brand-400"
                />
                La boite mail est accessible et n'est pas pleine
              </label>
              <label className="flex items-start gap-2 text-slate-300 light:text-slate-600">
                <input
                  type="checkbox"
                  checked={checks.receivable}
                  onChange={() => handleCheckbox('receivable')}
                  className="mt-0.5 h-4 w-4 rounded border-white/25 bg-slate-950/60 text-brand-500 focus:ring-brand-400"
                />
                Je peux recevoir des emails a cette adresse
              </label>
            </div>

            {isEmailValidated ? (
              <div className="mt-4 rounded-2xl border border-emerald-300/40 bg-emerald-500/15 p-3 text-sm text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
                <p className="inline-flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-4 w-4" />
                  Email confirme
                </p>
                <p className="mt-1 text-xs">Vous pouvez maintenant proceder au paiement</p>
              </div>
            ) : null}
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-soft light:border-slate-200 light:bg-white">
            <h2 className="text-xl font-bold text-white light:text-slate-900">Choisissez votre mode de paiement</h2>

            <div className="mt-4 space-y-3">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                const active = selectedMethod === method.id;

                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setSelectedMethod(method.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all duration-300 ${
                      active
                        ? 'border-brand-300/70 bg-brand-500/15 shadow-soft'
                        : 'border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.07] light:border-slate-200 light:bg-slate-50 light:hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="inline-flex items-center gap-2 text-sm font-semibold text-white light:text-slate-900">
                          <Icon className="h-4 w-4 text-brand-300 light:text-brand-600" />
                          {method.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-300 light:text-slate-600">{method.description}</p>
                        <p className="mt-1 text-xs font-medium text-slate-400 light:text-slate-500">{method.meta}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        {method.recommended ? (
                          <span className="rounded-full border border-brand-300/40 bg-brand-500/20 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-brand-100 light:border-brand-300 light:bg-brand-100 light:text-brand-700">
                            Recommande
                          </span>
                        ) : null}

                        {active ? <CheckCircle2 className="h-4.5 w-4.5 text-brand-300 light:text-brand-600" /> : null}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handlePay}
              disabled={!canPay}
              className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-brand-500 hover:shadow-premium disabled:cursor-not-allowed disabled:opacity-50"
            >
              Payer {formatXof(checkoutData.total)}
            </button>
            <p className="mt-2 text-center text-xs text-slate-400 light:text-slate-500">
              Paiement 100% securise via KKiaPay
            </p>

            {paymentDone ? (
              <div className="mt-4 rounded-2xl border border-emerald-300/40 bg-emerald-500/15 p-3 text-sm text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
                Paiement confirme. Vos billets seront envoyes par email.
              </div>
            ) : null}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-5 shadow-premium light:border-slate-200 light:bg-white">
            <h2 className="text-2xl font-bold text-white light:text-slate-900">Resume commande</h2>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400 light:text-slate-500">Numero de commande</p>
            <p className="mt-1 text-sm font-semibold text-white light:text-slate-900">{checkoutData.orderNumber}</p>

            <div className="mt-4 space-y-2 text-sm text-slate-300 light:text-slate-600">
              {checkoutData.tickets.map((ticket) => (
                <div key={ticket.id} className="flex items-center justify-between gap-3">
                  <span>{ticket.title} x{ticket.quantity}</span>
                  <span className="font-semibold text-white light:text-slate-900">{formatXof(ticket.price * ticket.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-white/10 pt-4 light:border-slate-200">
              <div className="flex items-center justify-between text-base font-bold text-white light:text-slate-900">
                <span>Total</span>
                <span>{formatXof(checkoutData.total)}</span>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-white/8 bg-white/[0.04] p-3 light:border-slate-200 light:bg-slate-50">
              <p className="text-xs uppercase tracking-[0.1em] text-slate-400 light:text-slate-500">Beneficiaire</p>
              <p className="mt-1 text-sm font-semibold text-white light:text-slate-900">{fullName}</p>
              <p className="mt-1 text-xs text-slate-300 light:text-slate-600">{checkoutData.buyer.email}</p>
            </div>

            <p className="mt-4 inline-flex items-center gap-2 text-xs text-slate-400 light:text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-300 light:text-emerald-600" />
              Paiement securise
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}
