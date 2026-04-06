import {
  Facebook,

  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Twitter
} from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';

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
    <footer className="border-t border-red-100 bg-white py-16">
      <div className="section-wrapper space-y-12">
        {/* Main Footer Links Grid */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand and Info */}
          <div className="sm:col-span-2 lg:col-span-2">
            <BrandLogo brand={brand} size="sm" />
            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-600">
              {t.footer.description}
            </p>

            <ul className="mt-6 space-y-3 text-sm text-slate-600">
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-red-600" />
                {t.footer.address}
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-red-600" />
                {t.footer.email}
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-red-600" />
                {t.footer.phone}
              </li>
            </ul>
          </div>

          {/* Links Column 1 */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-900">
              {t.footer.eventsTitle}
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-600">
              {t.footer.events.map((item) => (
                <li key={item}>
                  <a href="#" className="transition hover:text-red-700 hover:translate-x-1 inline-block">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Links Column 2 */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-900">
              {t.footer.accountTitle}
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-600">
              {t.footer.account.map((item) => (
                <li key={item}>
                  <a href="#" className="transition hover:text-red-700 hover:translate-x-1 inline-block">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Links Column 3 */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-900">
              {t.footer.supportTitle}
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-600">
              {t.footer.support.map((item) => (
                <li key={item}>
                  <a href="#" className="transition hover:text-red-700 hover:translate-x-1 inline-block">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Payment Methods Section */}
        <div className="space-y-4 rounded-3xl border border-red-50 bg-slate-50/50 p-6 md:p-8">
          <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
            {t.footer.paymentsTitle}
          </h4>
          <div className="flex flex-wrap gap-3">
            {paymentMethods.map((method) => (
              <article
                key={method.id}
                className="flex h-12 min-w-[3rem] items-center justify-center rounded-xl border border-white bg-white px-3 shadow-sm"
                title={method.name}
              >
                <img
                  src={method.logo}
                  alt={method.name}
                  loading="lazy"
                  className={`h-5 w-auto max-w-[80px] object-contain ${
                    method.id === 'momo' ? 'brightness-0' : ''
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
              </article>
            ))}
          </div>
        </div>

        {/* Bottom Section: Socials and Copyright */}
        <div className="flex flex-col gap-6 pt-8 border-t border-red-100 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            {socialLinks.map((link) => {
              const Icon = link.icon;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-red-100 bg-white text-slate-600 transition-all hover:bg-red-600 hover:text-white hover:border-red-600 hover:shadow-lg hover:-translate-y-1"
                  aria-label={link.id}
                >
                  <Icon className="h-4.5 w-4.5" />
                </a>
              );
            })}
          </div>

          <p className="notranslate text-sm text-slate-500" translate="no">
            Copyright {currentYear} <span className="font-bold italic"><span className="text-red-600">Even</span><span className="text-slate-900">flow</span></span>. Tous droits reserves.
          </p>
        </div>
      </div>
    </footer>
  );
}
