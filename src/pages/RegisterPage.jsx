import { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react';
import { authApi, ApiError } from '../lib/apiClient';
import { getDisplayNameFromUser, setSession } from '../lib/session';
import { refreshCartCount } from '../lib/shopClient';

function InputField({
  label,
  type = 'text',
  placeholder,
  icon: Icon,
  autoComplete,
  value,
  onChange,
  required = true
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-700">{label}</span>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <input
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          required={required}
          className="h-9 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/30"
        />
      </div>
    </label>
  );
}

function passwordStrength(password) {
  let score = 0;

  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { label: 'Faible', width: '25%', color: 'bg-rose-500' };
  if (score === 2) return { label: 'Moyen', width: '50%', color: 'bg-amber-500' };
  if (score === 3) return { label: 'Bon', width: '75%', color: 'bg-red-500' };
  return { label: 'Fort', width: '100%', color: 'bg-red-600' };
}

export default function RegisterPage({ onRegisterSuccess }) {
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const strength = passwordStrength(form.password);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setErrorMessage('');

    if (form.password !== form.confirmPassword) {
      setErrorMessage('Les mots de passe ne correspondent pas.');
      return;
    }

    if (!acceptTerms) {
      setErrorMessage('Veuillez accepter les conditions d\'utilisation.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = await authApi.register({
        email: form.email.trim(),
        password: form.password,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim() || undefined
      });

      setSession({
        accessToken: payload.accessToken,
        refreshToken: payload.refreshToken,
        user: payload.user
      });

      await refreshCartCount();

      if (onRegisterSuccess) {
        onRegisterSuccess(getDisplayNameFromUser(payload.user), '/events');
        return;
      }

      window.location.href = '/events';
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Inscription impossible. Veuillez reessayer.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-[calc(100vh-5rem)] items-center justify-center overflow-hidden px-4 py-6 sm:py-8">
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-red-500/14 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-black/10 blur-3xl" aria-hidden="true" />

      <section className="relative w-full max-w-[460px] rounded-3xl border border-red-100 bg-white/90 p-4 shadow-[0_24px_54px_-28px_rgba(127,29,29,0.25)] backdrop-blur-md sm:p-5">
        <header className="mb-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Inscription</p>
          <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">Creer un compte</h1>
        </header>

        <form className="space-y-2.5" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            <InputField
              label="First Name"
              placeholder="Votre prenom"
              icon={User}
              autoComplete="given-name"
              value={form.firstName}
              onChange={(event) =>
                setForm((previous) => ({ ...previous, firstName: event.target.value }))
              }
            />
            <InputField
              label="Last Name"
              placeholder="Votre nom"
              icon={User}
              autoComplete="family-name"
              value={form.lastName}
              onChange={(event) =>
                setForm((previous) => ({ ...previous, lastName: event.target.value }))
              }
            />
          </div>

          <InputField
            label="Email"
            type="email"
            placeholder="exemple@email.com"
            icon={Mail}
            autoComplete="email"
            value={form.email}
            onChange={(event) => setForm((previous) => ({ ...previous, email: event.target.value }))}
          />

          <InputField
            label="Phone"
            type="tel"
            placeholder="+229 01 00 00 00 00"
            icon={Phone}
            autoComplete="tel"
            value={form.phone}
            onChange={(event) => setForm((previous) => ({ ...previous, phone: event.target.value }))}
            required={false}
          />

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-700">Password</span>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="********"
                autoComplete="new-password"
                value={form.password}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, password: event.target.value }))
                }
                required
                className="h-9 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-red-600"
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Eye className="h-3.5 w-3.5" aria-hidden="true" />}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Force du mot de passe: {strength.label}</p>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
              <span
                className={`block h-full ${strength.color} transition-all duration-300`}
                style={{ width: strength.width }}
              />
            </div>
          </label>

          <InputField
            label="Confirm Password"
            type="password"
            placeholder="********"
            icon={Lock}
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(event) =>
              setForm((previous) => ({ ...previous, confirmPassword: event.target.value }))
            }
          />

          <label className="mt-1 flex items-start gap-2.5 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(event) => setAcceptTerms(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 bg-white text-brand-500 focus:ring-brand-400"
            />
            <span>
              I accept the{' '}
              <a href="#" className="font-medium text-red-700 underline decoration-red-400/60 underline-offset-2 hover:text-red-800">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="#" className="font-medium text-red-700 underline decoration-red-400/60 underline-offset-2 hover:text-red-800">
                Privacy Policy
              </a>
            </span>
          </label>

          {errorMessage ? (
            <p className="rounded-xl border border-rose-300/45 bg-rose-100 px-3 py-2 text-xs text-rose-700">
              {errorMessage}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 h-10 w-full rounded-xl bg-red-600 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-300/70"
          >
            {submitting ? 'Inscription...' : 'S\'inscrire'}
          </button>
        </form>

        <p className="mt-3 text-center text-sm text-slate-600">
          Vous avez deja un compte ?{' '}
          <a
            href="/login"
            className="font-semibold text-red-600 transition hover:text-red-700"
          >
            Se connecter
          </a>
        </p>
      </section>
    </main>
  );
}
