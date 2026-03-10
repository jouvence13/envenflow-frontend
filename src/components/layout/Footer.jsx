import {
  Facebook,
  Heart,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Twitter
} from 'lucide-react';

const paymentMethods = [
  {
    id: 'momo',
    name: 'MoMo',
    logo: 'https://logo.clearbit.com/mtn.com',
    fallbackLogo: 'https://www.google.com/s2/favicons?sz=128&domain_url=https://mtn.com'
  },
  {
    id: 'orange-money',
    name: 'Orange Money',
    logo: 'https://logo.clearbit.com/orange.com',
    fallbackLogo: 'https://www.google.com/s2/favicons?sz=128&domain_url=https://orange.com'
  },
  {
    id: 'wave',
    name: 'Wave',
    logo: 'https://logo.clearbit.com/wave.com',
    fallbackLogo: 'https://www.google.com/s2/favicons?sz=128&domain_url=https://wave.com'
  },
  {
    id: 'airtel-money',
    name: 'Airtel Money',
    logo: 'https://logo.clearbit.com/airtel.com',
    fallbackLogo: 'https://www.google.com/s2/favicons?sz=128&domain_url=https://airtel.com'
  },
  {
    id: 'visa',
    name: 'Visa',
    logo: 'https://logo.clearbit.com/visa.com',
    fallbackLogo: 'https://www.google.com/s2/favicons?sz=128&domain_url=https://visa.com'
  },
  {
    id: 'mastercard',
    name: 'Mastercard',
    logo: 'https://logo.clearbit.com/mastercard.com',
    fallbackLogo: 'https://www.google.com/s2/favicons?sz=128&domain_url=https://mastercard.com'
  },
  {
    id: 'paypal',
    name: 'PayPal',
    logo: 'https://logo.clearbit.com/paypal.com',
    fallbackLogo: 'https://www.google.com/s2/favicons?sz=128&domain_url=https://paypal.com'
  },
  {
    id: 'kkiapay',
    name: 'KkiaPay',
    logo: 'https://logo.clearbit.com/kkiapay.me',
    fallbackLogo: 'https://www.google.com/s2/favicons?sz=128&domain_url=https://kkiapay.me'
  },
  {
    id: 'fedapay',
    name: 'FedaPay',
    logo: 'https://logo.clearbit.com/fedapay.com',
    fallbackLogo: 'https://www.google.com/s2/favicons?sz=128&domain_url=https://fedapay.com'
  }
];

function getTextLogoFallback(name) {
  const safeName = encodeURIComponent(name);

  return `https://dummyimage.com/180x72/0f172a/e2e8f0&text=${safeName}`;
}

const socialLinks = [
  { id: 'facebook', icon: Facebook, href: '#' },
  { id: 'twitter', icon: Twitter, href: '#' },
  { id: 'instagram', icon: Instagram, href: '#' },
  { id: 'linkedin', icon: Linkedin, href: '#' }
];

export default function Footer({ t, brand }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-slate-950/60 py-16 light:border-slate-200 light:bg-white/80">
      <div className="section-wrapper space-y-10">
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="notranslate inline-flex items-center gap-3" translate="no">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-cyan-500 font-display text-lg font-bold text-white">
                X
              </span>
              <span className="text-xl font-bold text-white light:text-slate-900" translate="no">
                {brand}
              </span>
            </div>

            <p className="mt-4 max-w-md text-sm muted-text">{t.footer.description}</p>

            <ul className="mt-5 space-y-2 text-sm muted-text">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-300 light:text-brand-600" />
                {t.footer.address}
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-brand-300 light:text-brand-600" />
                {t.footer.email}
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-brand-300 light:text-brand-600" />
                {t.footer.phone}
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-white light:text-slate-900">
              {t.footer.eventsTitle}
            </h3>
            <ul className="mt-4 space-y-2 text-sm muted-text">
              {t.footer.events.map((item) => (
                <li key={item}>
                  <a href="#" className="transition hover:text-white light:hover:text-slate-900">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-white light:text-slate-900">
              {t.footer.accountTitle}
            </h3>
            <ul className="mt-4 space-y-2 text-sm muted-text">
              {t.footer.account.map((item) => (
                <li key={item}>
                  <a href="#" className="transition hover:text-white light:hover:text-slate-900">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-white light:text-slate-900">
              {t.footer.supportTitle}
            </h3>
            <ul className="mt-4 space-y-2 text-sm muted-text">
              {t.footer.support.map((item) => (
                <li key={item}>
                  <a href="#" className="transition hover:text-white light:hover:text-slate-900">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-transparent bg-white/5 p-4 light:border-transparent light:bg-slate-50">
          <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-200 light:text-slate-700">
            {t.footer.paymentsTitle}
          </h4>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9">
            {paymentMethods.map((method) => (
              <article
                key={method.id}
                className="flex h-16 flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-transparent px-2 light:border-slate-200 light:bg-transparent"
                title={method.name}
              >
                <img
                  src={method.logo}
                  alt={method.name}
                  loading="lazy"
                  className={`h-5 w-auto max-w-[88px] object-contain ${
                    method.id === 'momo' ? 'brightness-0 invert light:brightness-0 light:invert-0' : ''
                  }`}
                  onError={(event) => {
                    if (event.currentTarget.src !== method.fallbackLogo) {
                      event.currentTarget.src = method.fallbackLogo;
                      return;
                    }

                    event.currentTarget.onerror = null;
                    event.currentTarget.src = getTextLogoFallback(method.name);
                  }}
                />
                <span className="text-center text-[10px] font-semibold leading-tight text-slate-200 light:text-slate-700">
                  {method.name}
                </span>
              </article>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-slate-300 light:border-slate-200 light:text-slate-600 md:flex-row md:items-center md:justify-between">
          <p className="notranslate" translate="no">
            Copyright {currentYear} {brand}. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-1">
            {t.footer.madeWith}
            <Heart className="h-4 w-4 text-pink-400" fill="currentColor" />
            {t.footer.madeIn}
          </p>
          <div className="flex items-center gap-2">
            {socialLinks.map((link) => {
              const Icon = link.icon;

              return (
                <a
                  key={link.id}
                  href={link.href}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-100 transition hover:border-brand-300/50 hover:text-white light:border-slate-300 light:bg-white light:text-slate-700"
                  aria-label={link.id}
                >
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}
