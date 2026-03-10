import { useState } from 'react';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';

function InputField({ label, type = 'text', placeholder, icon: Icon, autoComplete, rightSlot }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-200">{label}</span>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <input
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="h-9 w-full rounded-xl border border-white/10 bg-slate-950/55 pl-9 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-brand-300/55 focus:ring-2 focus:ring-brand-400/35"
        />
        {rightSlot}
      </div>
    </label>
  );
}

export default function LoginPage({ onLoginSuccess }) {
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (onLoginSuccess) {
      onLoginSuccess('Aminata Doe', '/events');
      return;
    }

    window.location.href = '/events';
  };

  return (
    <main className="relative flex h-[calc(100vh-5rem)] items-center justify-center overflow-hidden bg-gradient-to-br from-[#071329] via-[#0a1c3a] to-[#071429] px-4 py-3 sm:py-4">
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-blue-500/12 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" aria-hidden="true" />

      <section className="relative w-full max-w-[430px] rounded-3xl border border-white/10 bg-slate-900/70 p-4 shadow-[0_24px_54px_-28px_rgba(2,6,23,0.9)] backdrop-blur-md sm:p-5">
        <header className="mb-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">Connexion</p>
          <h1 className="mt-1 text-xl font-bold text-white sm:text-2xl">Bon retour</h1>
          <p className="mt-1 text-sm muted-text">Connectez-vous pour acceder a votre espace.</p>
        </header>

        <form className="space-y-2.5" onSubmit={handleSubmit}>
          <InputField
            label="Email"
            type="email"
            placeholder="exemple@email.com"
            icon={Mail}
            autoComplete="email"
          />

          <InputField
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="********"
            icon={Lock}
            autoComplete="current-password"
            rightSlot={
              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-200"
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
            <label className="inline-flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-white/25 bg-slate-950/60 text-brand-500 focus:ring-brand-400"
              />
              Se souvenir de moi
            </label>
            <a href="#" className="text-xs font-medium text-brand-300 transition hover:text-brand-200">
              Mot de passe oublie ?
            </a>
          </div>

          <button
            type="submit"
            className="mt-1 h-10 w-full rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-500 focus-visible:ring-2 focus-visible:ring-brand-300/70"
          >
            Se connecter
          </button>
        </form>

        <p className="mt-3 text-center text-sm text-slate-400">
          Vous n'avez pas encore de compte ?{' '}
          <a href="/register" className="font-semibold text-brand-300 transition hover:text-brand-200">
            S'inscrire
          </a>
        </p>
      </section>
    </main>
  );
}
