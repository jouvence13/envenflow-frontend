import { useState } from 'react';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { authApi, ApiError } from '../lib/apiClient';
import { getDisplayNameFromUser, setSession } from '../lib/session';
import { refreshCartCount } from '../lib/shopClient';

function InputField({
  label,
  type = 'text',
  placeholder,
  icon: Icon,
  autoComplete,
  rightSlot,
  value,
  onChange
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
          required
          className="h-9 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-300/60 focus:ring-2 focus:ring-brand-400/30"
        />
        {rightSlot}
      </div>
    </label>
  );
}

export default function LoginPage({ onLoginSuccess }) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage('');
    setInfoMessage('');

    try {
      const payload = await authApi.login({
        email: email.trim(),
        password
      });

      setSession({
        accessToken: payload.accessToken,
        refreshToken: payload.refreshToken,
        user: payload.user
      });

      await refreshCartCount();

      if (onLoginSuccess) {
        onLoginSuccess(getDisplayNameFromUser(payload.user), '/events');
        return;
      }

      window.location.href = '/events';
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Connexion impossible. Veuillez reessayer.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    if (!email.trim()) {
      setErrorMessage('Renseignez votre email pour recevoir un lien de reinitialisation.');
      return;
    }

    try {
      await authApi.forgotPassword({ email: email.trim() });
      setInfoMessage('Demande envoyee. Verifiez votre email.');
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Impossible d\'envoyer la demande de reinitialisation.');
      }
    }
  };

  return (
    <main className="relative flex min-h-[calc(100vh-5rem)] items-center justify-center overflow-hidden px-4 py-6 sm:py-8">
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-red-500/14 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-black/10 blur-3xl" aria-hidden="true" />

      <section className="relative w-full max-w-[430px] rounded-3xl border border-red-100 bg-white/90 p-4 shadow-[0_24px_54px_-28px_rgba(127,29,29,0.25)] backdrop-blur-md sm:p-5">
        <header className="mb-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Connexion</p>
          <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">Bon retour</h1>
          <p className="mt-1 text-sm muted-text">Connectez-vous pour acceder a votre espace.</p>
        </header>

        <form className="space-y-2.5" onSubmit={handleSubmit}>
          <InputField
            label="Email"
            type="email"
            placeholder="exemple@email.com"
            icon={Mail}
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <InputField
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="********"
            icon={Lock}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            rightSlot={
              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-red-600"
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              >
                {showPassword ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            }
          />

          <div className="flex items-center justify-between gap-3 pt-0.5">
            <span className="inline-flex items-center gap-2 text-xs text-slate-600">
              Connexion securisee
            </span>
            <button
              type="button"
              onClick={handleForgotPassword}
              className="text-xs font-medium text-red-600 transition hover:text-red-700"
            >
              Mot de passe oublie ?
            </button>
          </div>

          {errorMessage ? (
            <p className="rounded-xl border border-rose-300/45 bg-rose-100 px-3 py-2 text-xs text-rose-700">
              {errorMessage}
            </p>
          ) : null}

          {infoMessage ? (
            <p className="rounded-xl border border-emerald-300/45 bg-emerald-100 px-3 py-2 text-xs text-emerald-700">
              {infoMessage}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 h-10 w-full rounded-xl bg-red-600 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-300/70"
          >
            {submitting ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <p className="mt-3 text-center text-sm text-slate-600">
          Vous n'avez pas encore de compte ?{' '}
          <a href="/register" className="font-semibold text-red-600 transition hover:text-red-700">
            S'inscrire
          </a>
        </p>
      </section>
    </main>
  );
}
