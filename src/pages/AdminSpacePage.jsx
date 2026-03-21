import { useEffect, useState } from 'react';
import { Check, Loader2, Shield, X } from 'lucide-react';
import { ApiError } from '../lib/apiClient';
import {
  fetchAdminDashboard,
  fetchAdminOrganizerApplications,
  fetchAdminStoreApplications,
  fetchProfessionalContext,
  reviewAdminOrganizerApplication,
  reviewAdminStoreApplication
} from '../lib/accountClient';

function MetricCard({ label, value }) {
  return (
    <article className="rounded-xl border border-white/10 bg-white/[0.03] p-3 light:border-slate-200 light:bg-slate-50">
      <p className="text-xs uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-white light:text-slate-900">{value}</p>
    </article>
  );
}

function ApplicationCard({ title, application, onApprove, onReject, busyId }) {
  const isBusy = busyId === application.id;
  const fullName = `${application.applicant?.profile?.firstName || ''} ${application.applicant?.profile?.lastName || ''}`.trim();

  return (
    <article className="rounded-xl border border-white/10 bg-white/[0.03] p-3 light:border-slate-200 light:bg-slate-50">
      <p className="text-xs uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">{title}</p>
      <p className="mt-1 text-sm font-semibold text-white light:text-slate-900">{fullName || application.applicant?.email}</p>
      <p className="text-xs text-slate-400 light:text-slate-500">{application.applicant?.email}</p>
      <p className="mt-2 text-xs text-slate-300 light:text-slate-600">
        {application.organizationName || application.storeName}
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => onApprove(application.id)}
          disabled={isBusy}
          className="inline-flex h-9 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
          Approuver
        </button>
        <button
          type="button"
          onClick={() => onReject(application.id)}
          disabled={isBusy}
          className="inline-flex h-9 items-center gap-1 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <X className="h-3.5 w-3.5" />
          Rejeter
        </button>
      </div>
    </article>
  );
}

export default function AdminSpacePage() {
  const [allowed, setAllowed] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [storeApplications, setStoreApplications] = useState([]);
  const [organizerApplications, setOrganizerApplications] = useState([]);
  const [busyId, setBusyId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  async function loadData({ silent = false } = {}) {
    if (silent) {
      setRefreshing(true);
    } else {
      setInitialLoading(true);
    }

    setErrorMessage('');

    try {
      const context = await fetchProfessionalContext();
      const canAccess = Boolean(context?.spaces?.admin?.enabled);

      setAllowed(canAccess);

      if (!canAccess) {
        if (silent) {
          setRefreshing(false);
        } else {
          setInitialLoading(false);
        }
        return;
      }

      const [dashboardPayload, storeAppsPayload, organizerAppsPayload] = await Promise.all([
        fetchAdminDashboard(),
        fetchAdminStoreApplications('PENDING'),
        fetchAdminOrganizerApplications('PENDING')
      ]);

      setDashboard(dashboardPayload || null);
      setStoreApplications(storeAppsPayload || []);
      setOrganizerApplications(organizerAppsPayload || []);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Impossible de charger l\'espace admin.');
      }
    } finally {
      if (silent) {
        setRefreshing(false);
      } else {
        setInitialLoading(false);
      }
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  const handleReviewStore = async (id, status) => {
    setBusyId(id);
    setErrorMessage('');

    try {
      await reviewAdminStoreApplication(id, status);
      await loadData({ silent: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Action admin impossible pour la demande vendeur.');
      }
    } finally {
      setBusyId('');
    }
  };

  const handleReviewOrganizer = async (id, status) => {
    setBusyId(id);
    setErrorMessage('');

    try {
      await reviewAdminOrganizerApplication(id, status);
      await loadData({ silent: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Action admin impossible pour la demande organisateur.');
      }
    } finally {
      setBusyId('');
    }
  };

  if (initialLoading) {
    return (
      <main className="section-wrapper py-8">
        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
          <p className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement de l'espace admin...
          </p>
        </section>
      </main>
    );
  }

  if (!allowed) {
    return (
      <main className="section-wrapper py-8">
        <section className="rounded-2xl border border-amber-300/35 bg-amber-500/12 p-5 text-sm text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700">
          Cet espace est reserve aux administrateurs.
        </section>
      </main>
    );
  }

  return (
    <main className="section-wrapper space-y-6 py-8">
      <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-6 shadow-soft light:border-slate-200 light:bg-white sm:p-8">
        <p className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.03] text-blue-200 light:border-slate-300 light:bg-slate-50 light:text-blue-700">
          <Shield className="h-5 w-5" />
        </p>
        <h1 className="mt-3 text-3xl font-bold text-white light:text-slate-900">Espace admin</h1>
        <p className="mt-2 text-sm text-slate-300 light:text-slate-600">
          Validez les demandes professionnelles et suivez les indicateurs platform.
        </p>
        {refreshing ? (
          <p className="mt-3 inline-flex items-center gap-2 text-xs text-slate-300 light:text-slate-600">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Mise a jour des demandes...
          </p>
        ) : null}
      </section>

      {errorMessage ? (
        <section className="rounded-2xl border border-rose-300/35 bg-rose-500/12 p-4 text-sm text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
          {errorMessage}
        </section>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Demandes vendeur" value={dashboard?.pendingStoreApplications || 0} />
        <MetricCard label="Demandes organisateur" value={dashboard?.pendingOrganizerApplications || 0} />
        <MetricCard label="Utilisateurs" value={dashboard?.usersCount || 0} />
        <MetricCard label="Evenements" value={dashboard?.eventsCount || 0} />
      </section>

      <section className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
        <h2 className="text-lg font-bold text-white light:text-slate-900">Actions rapides</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href="/organizer-space/events"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            <Check className="h-4 w-4" />
            Ajouter un evenement
          </a>
          <a
            href="/organizer-space"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 text-sm font-semibold text-white transition hover:bg-white/[0.1] light:border-slate-300 light:bg-slate-50 light:text-slate-700"
          >
            Espace organisateur
          </a>
          <a
            href="/seller-space"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 text-sm font-semibold text-white transition hover:bg-white/[0.1] light:border-slate-300 light:bg-slate-50 light:text-slate-700"
          >
            Espace vendeur
          </a>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
          <h2 className="text-lg font-bold text-white light:text-slate-900">Demandes vendeur</h2>
          <div className="mt-4 space-y-2">
            {storeApplications.length === 0 ? (
              <p className="text-sm text-slate-300 light:text-slate-600">Aucune demande en attente.</p>
            ) : (
              storeApplications.map((application) => (
                <ApplicationCard
                  key={application.id}
                  title="Seller request"
                  application={application}
                  busyId={busyId}
                  onApprove={(id) => handleReviewStore(id, 'APPROVED')}
                  onReject={(id) => handleReviewStore(id, 'REJECTED')}
                />
              ))
            )}
          </div>
        </article>

        <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
          <h2 className="text-lg font-bold text-white light:text-slate-900">Demandes organisateur</h2>
          <div className="mt-4 space-y-2">
            {organizerApplications.length === 0 ? (
              <p className="text-sm text-slate-300 light:text-slate-600">Aucune demande en attente.</p>
            ) : (
              organizerApplications.map((application) => (
                <ApplicationCard
                  key={application.id}
                  title="Organizer request"
                  application={application}
                  busyId={busyId}
                  onApprove={(id) => handleReviewOrganizer(id, 'APPROVED')}
                  onReject={(id) => handleReviewOrganizer(id, 'REJECTED')}
                />
              ))
            )}
          </div>
        </article>
      </section>
    </main>
  );
}
