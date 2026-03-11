import { useEffect, useMemo, useState } from 'react';
import { Building2, Loader2, Shield, Store, UserCircle2 } from 'lucide-react';
import { ApiError } from '../lib/apiClient';
import { fetchProfessionalContext, submitProfessionalRequests } from '../lib/accountClient';

function statusClass(status) {
  if (status === 'APPROVED') {
    return 'border-emerald-300/35 bg-emerald-500/18 text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700';
  }

  if (status === 'REJECTED') {
    return 'border-rose-300/35 bg-rose-500/18 text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700';
  }

  return 'border-amber-300/35 bg-amber-500/18 text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700';
}

function SpaceCard({ title, enabled, description, href, icon: Icon }) {
  return (
    <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 light:border-slate-200 light:bg-slate-50">
      <p className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-slate-950/45 text-blue-200 light:border-slate-300 light:bg-white light:text-blue-700">
        <Icon className="h-4 w-4" />
      </p>
      <h3 className="mt-3 text-sm font-bold text-white light:text-slate-900">{title}</h3>
      <p className="mt-1 text-xs text-slate-300 light:text-slate-600">{description}</p>
      <p className="mt-2 text-xs">
        <span
          className={`inline-flex rounded-full border px-2 py-1 font-semibold ${
            enabled
              ? 'border-emerald-300/35 bg-emerald-500/18 text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700'
              : 'border-slate-300/35 bg-slate-500/18 text-slate-200 light:border-slate-300 light:bg-slate-100 light:text-slate-700'
          }`}
        >
          {enabled ? 'Actif' : 'Non actif'}
        </span>
      </p>
      {enabled ? (
        <a
          href={href}
          className="mt-3 inline-flex h-9 items-center justify-center rounded-xl bg-brand-600 px-3 text-xs font-semibold text-white transition hover:bg-brand-700"
        >
          Ouvrir l'espace
        </a>
      ) : null}
    </article>
  );
}

export default function ProfileDashboardPage() {
  const [context, setContext] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [wantsOrganizer, setWantsOrganizer] = useState(false);
  const [wantsSeller, setWantsSeller] = useState(false);
  const [organizerName, setOrganizerName] = useState('');
  const [organizerDescription, setOrganizerDescription] = useState('');
  const [storeName, setStoreName] = useState('');
  const [storePhone, setStorePhone] = useState('');
  const [storeWhatsApp, setStoreWhatsApp] = useState('');
  const [storeDescription, setStoreDescription] = useState('');

  const organizerEnabled = Boolean(context?.spaces?.organizer?.enabled);
  const sellerEnabled = Boolean(context?.spaces?.seller?.enabled);
  const adminEnabled = Boolean(context?.spaces?.admin?.enabled);

  const latestOrganizerApplication = useMemo(
    () => (Array.isArray(context?.applications?.organizer) ? context.applications.organizer[0] : null),
    [context]
  );

  const latestSellerApplication = useMemo(
    () => (Array.isArray(context?.applications?.seller) ? context.applications.seller[0] : null),
    [context]
  );

  async function loadContext() {
    setLoading(true);
    setErrorMessage('');

    try {
      const payload = await fetchProfessionalContext();
      setContext(payload);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Impossible de charger votre espace utilisateur.');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadContext();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!wantsOrganizer && !wantsSeller) {
      setErrorMessage('Selectionnez au moins un type de demande.');
      return;
    }

    if (wantsOrganizer && !organizerEnabled && organizerName.trim().length < 2) {
      setErrorMessage('Renseignez le nom de votre organisation.');
      return;
    }

    if (wantsSeller && !sellerEnabled && storeName.trim().length < 2) {
      setErrorMessage('Renseignez le nom de votre boutique.');
      return;
    }

    const payload = {};

    if (wantsOrganizer && !organizerEnabled) {
      payload.organizer = {
        organizationName: organizerName.trim(),
        description: organizerDescription.trim() || undefined
      };
    }

    if (wantsSeller && !sellerEnabled) {
      payload.seller = {
        storeName: storeName.trim(),
        phone: storePhone.trim() || undefined,
        whatsappNumber: storeWhatsApp.trim() || undefined,
        description: storeDescription.trim() || undefined
      };
    }

    if (!payload.organizer && !payload.seller) {
      setErrorMessage('Aucune nouvelle demande a envoyer.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await submitProfessionalRequests(payload);
      if (response?.context) {
        setContext(response.context);
      } else {
        await loadContext();
      }
      setSuccessMessage('Votre demande a bien ete envoyee.');
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Impossible d\'envoyer la demande pour le moment.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="section-wrapper space-y-6 py-8">
      <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-6 shadow-soft light:border-slate-200 light:bg-white sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400 light:text-slate-500">
          Tableau de bord utilisateur
        </p>
        <h1 className="mt-2 text-3xl font-bold text-white light:text-slate-900">Mon espace</h1>
        <p className="mt-2 text-sm text-slate-300 light:text-slate-600">
          Le compte cree par inscription reste un compte utilisateur standard. Vous pouvez demander des acces professionnels depuis ici.
        </p>
      </section>

      {loading ? (
        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
          <p className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement de votre espace...
          </p>
        </section>
      ) : null}

      {errorMessage ? (
        <section className="rounded-2xl border border-rose-300/35 bg-rose-500/12 p-4 text-sm text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
          {errorMessage}
        </section>
      ) : null}

      {!loading ? (
        <>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <SpaceCard
              title="Espace utilisateur"
              enabled
              description="Navigation, billets, shop, votes, lives, profil."
              href="/profile"
              icon={UserCircle2}
            />
            <SpaceCard
              title="Espace organisateur"
              enabled={organizerEnabled}
              description="Evenements, tickets, scans, lives, concours."
              href="/organizer-space"
              icon={Building2}
            />
            <SpaceCard
              title="Espace vendeur"
              enabled={sellerEnabled}
              description="Boutiques, produits, stock, commandes, paiements."
              href="/seller-space"
              icon={Store}
            />
            <SpaceCard
              title="Espace admin"
              enabled={adminEnabled}
              description="Moderation et validation des demandes pro."
              href="/admin-space"
              icon={Shield}
            />
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
              <h2 className="text-lg font-bold text-white light:text-slate-900">Etat des demandes</h2>
              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 light:border-slate-200 light:bg-slate-50">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">
                    Organisateur
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className={`inline-flex rounded-full border px-2 py-1 text-xs font-semibold ${statusClass(latestOrganizerApplication?.status || (organizerEnabled ? 'APPROVED' : 'PENDING'))}`}>
                      {organizerEnabled ? 'ACTIF' : latestOrganizerApplication?.status || 'Aucune demande'}
                    </span>
                    {latestOrganizerApplication?.organizationName ? (
                      <span className="text-xs text-slate-300 light:text-slate-600">{latestOrganizerApplication.organizationName}</span>
                    ) : null}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 light:border-slate-200 light:bg-slate-50">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">
                    Vendeur
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className={`inline-flex rounded-full border px-2 py-1 text-xs font-semibold ${statusClass(latestSellerApplication?.status || (sellerEnabled ? 'APPROVED' : 'PENDING'))}`}>
                      {sellerEnabled ? 'ACTIF' : latestSellerApplication?.status || 'Aucune demande'}
                    </span>
                    {latestSellerApplication?.storeName ? (
                      <span className="text-xs text-slate-300 light:text-slate-600">{latestSellerApplication.storeName}</span>
                    ) : null}
                  </div>
                </div>
              </div>
            </article>

            <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
              <h2 className="text-lg font-bold text-white light:text-slate-900">Demander un acces professionnel</h2>
              <p className="mt-1 text-xs text-slate-300 light:text-slate-600">
                Une fois approuve, l'espace correspondant apparaitra automatiquement dans votre compte.
              </p>

              <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
                <label className="flex items-center gap-2 text-sm text-slate-200 light:text-slate-700">
                  <input
                    type="checkbox"
                    checked={wantsOrganizer}
                    onChange={(event) => setWantsOrganizer(event.target.checked)}
                    disabled={organizerEnabled}
                  />
                  Demande organisateur
                </label>

                {wantsOrganizer && !organizerEnabled ? (
                  <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 light:border-slate-200 light:bg-slate-50">
                    <input
                      value={organizerName}
                      onChange={(event) => setOrganizerName(event.target.value)}
                      placeholder="Nom de l'organisation"
                      className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
                    />
                    <textarea
                      value={organizerDescription}
                      onChange={(event) => setOrganizerDescription(event.target.value)}
                      placeholder="Description de vos activites"
                      rows={3}
                      className="w-full rounded-xl border border-white/10 bg-slate-950/60 p-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
                    />
                  </div>
                ) : null}

                <label className="flex items-center gap-2 text-sm text-slate-200 light:text-slate-700">
                  <input
                    type="checkbox"
                    checked={wantsSeller}
                    onChange={(event) => setWantsSeller(event.target.checked)}
                    disabled={sellerEnabled}
                  />
                  Demande vendeur
                </label>

                {wantsSeller && !sellerEnabled ? (
                  <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 light:border-slate-200 light:bg-slate-50">
                    <input
                      value={storeName}
                      onChange={(event) => setStoreName(event.target.value)}
                      placeholder="Nom de la boutique"
                      className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
                    />
                    <div className="grid gap-2 md:grid-cols-2">
                      <input
                        value={storePhone}
                        onChange={(event) => setStorePhone(event.target.value)}
                        placeholder="Telephone"
                        className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
                      />
                      <input
                        value={storeWhatsApp}
                        onChange={(event) => setStoreWhatsApp(event.target.value)}
                        placeholder="WhatsApp"
                        className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
                      />
                    </div>
                    <textarea
                      value={storeDescription}
                      onChange={(event) => setStoreDescription(event.target.value)}
                      placeholder="Description de votre activite commerciale"
                      rows={3}
                      className="w-full rounded-xl border border-white/10 bg-slate-950/60 p-3 text-sm text-white placeholder:text-slate-500 light:border-slate-300 light:bg-white light:text-slate-800"
                    />
                  </div>
                ) : null}

                {successMessage ? (
                  <p className="rounded-xl border border-emerald-300/35 bg-emerald-500/12 px-3 py-2 text-xs text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
                    {successMessage}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {submitting ? 'Envoi en cours...' : 'Envoyer ma demande'}
                </button>
              </form>
            </article>
          </section>
        </>
      ) : null}
    </main>
  );
}
