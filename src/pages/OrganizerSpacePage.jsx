import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  CalendarCheck2,
  Loader2,
  MicVocal,
  QrCode,
  Search,
  Ticket,
  Trash2,
  Trophy,
  Users
} from 'lucide-react';
import { ApiError } from '../lib/apiClient';
import {
  createContestCandidate,
  createEventTicketType,
  createOrganizerContest,
  createOrganizerEvent,
  createOrganizerLive,
  deleteOrganizerEvent,
  fetchEventBookings,
  fetchEventTicketScans,
  fetchProfessionalContext,
  listOrganizerManagedEvents,
  scanEventTicket,
  updateOrganizerEvent
} from '../lib/accountClient';

const EMPTY_SCAN_SUMMARY = {
  valid: 0,
  alreadyUsed: 0,
  cancelled: 0,
  expired: 0,
  invalid: 0
};

const EVENT_STATUS_FILTERS = ['ALL', 'DRAFT', 'SCHEDULED', 'ONGOING', 'COMPLETED', 'CANCELLED'];

const EVENT_STATUS_LABELS = {
  ALL: 'Tous statuts',
  DRAFT: 'Brouillon',
  SCHEDULED: 'Programme',
  ONGOING: 'En cours',
  COMPLETED: 'Termine',
  CANCELLED: 'Annule'
};

const PUBLICATION_STATUS_LABELS = {
  DRAFT: 'Brouillon',
  PENDING_REVIEW: 'En revue',
  PUBLISHED: 'Publie',
  ARCHIVED: 'Archive',
  REJECTED: 'Rejete'
};

function MetricCard({ label, value }) {
  return (
    <article className="rounded-xl border border-white/10 bg-white/[0.03] p-3 light:border-slate-200 light:bg-slate-50">
      <p className="text-xs uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-white light:text-slate-900">{value}</p>
    </article>
  );
}

function toInputDateTime(value) {
  if (!value) {
    return '';
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }

  const timezoneOffset = parsed.getTimezoneOffset() * 60000;
  return new Date(parsed.getTime() - timezoneOffset).toISOString().slice(0, 16);
}

function formatDate(value) {
  if (!value) {
    return '-';
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return '-';
  }

  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(parsed);
}

function getErrorMessage(error, fallback) {
  if (error instanceof ApiError) {
    return error.message;
  }

  return fallback;
}

function getStatusChipClass(status) {
  if (status === 'SCHEDULED') {
    return 'border-emerald-300/40 bg-emerald-500/15 text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700';
  }

  if (status === 'ONGOING') {
    return 'border-cyan-300/40 bg-cyan-500/15 text-cyan-100 light:border-cyan-300 light:bg-cyan-100 light:text-cyan-700';
  }

  if (status === 'COMPLETED') {
    return 'border-slate-300/40 bg-slate-500/15 text-slate-100 light:border-slate-300 light:bg-slate-200 light:text-slate-700';
  }

  if (status === 'CANCELLED') {
    return 'border-rose-300/40 bg-rose-500/15 text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700';
  }

  return 'border-amber-300/40 bg-amber-500/15 text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700';
}

function getPublicationChipClass(status) {
  if (status === 'PUBLISHED') {
    return 'border-emerald-300/40 bg-emerald-500/15 text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700';
  }

  if (status === 'ARCHIVED') {
    return 'border-slate-300/40 bg-slate-500/15 text-slate-100 light:border-slate-300 light:bg-slate-200 light:text-slate-700';
  }

  if (status === 'REJECTED') {
    return 'border-rose-300/40 bg-rose-500/15 text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700';
  }

  return 'border-blue-300/40 bg-blue-500/15 text-blue-100 light:border-blue-300 light:bg-blue-100 light:text-blue-700';
}

function getEventStatusLabel(status) {
  return EVENT_STATUS_LABELS[status] || status;
}

function getPublicationStatusLabel(status) {
  return PUBLICATION_STATUS_LABELS[status] || status;
}

function extractTicketIdFromQr(rawValue) {
  const value = (rawValue || '').trim();

  if (!value) {
    return '';
  }

  if (value.startsWith('{')) {
    try {
      const parsed = JSON.parse(value);
      if (typeof parsed?.ticketId === 'string' && parsed.ticketId.trim()) {
        return parsed.ticketId.trim();
      }

      if (typeof parsed?.ticket_id === 'string' && parsed.ticket_id.trim()) {
        return parsed.ticket_id.trim();
      }

      if (typeof parsed?.id === 'string' && parsed.id.trim()) {
        return parsed.id.trim();
      }
    } catch {
      // Keep fallback behavior for non-JSON QR payloads.
    }
  }

  try {
    const asUrl = new URL(value);
    const fromQuery =
      asUrl.searchParams.get('ticketId') ||
      asUrl.searchParams.get('ticket_id') ||
      asUrl.searchParams.get('id');

    if (fromQuery && fromQuery.trim()) {
      return fromQuery.trim();
    }

    const pathSegments = asUrl.pathname.split('/').filter(Boolean);
    const ticketsIndex = pathSegments.findIndex((segment) => segment === 'tickets');

    if (ticketsIndex !== -1 && pathSegments[ticketsIndex + 1]) {
      return pathSegments[ticketsIndex + 1];
    }
  } catch {
    // Value is not a URL; keep fallback behavior.
  }

  return value;
}

export default function OrganizerSpacePage() {
  const [context, setContext] = useState(null);
  const [eventsCatalog, setEventsCatalog] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [scanLogs, setScanLogs] = useState([]);
  const [scanSummary, setScanSummary] = useState(EMPTY_SCAN_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [activePanel, setActivePanel] = useState('events');
  const [submittingSection, setSubmittingSection] = useState('');
  const [eventSearch, setEventSearch] = useState('');
  const [eventStatusFilter, setEventStatusFilter] = useState('ALL');
  const [eventSortOrder, setEventSortOrder] = useState('soonest');

  const [editingEventId, setEditingEventId] = useState('');
  const [selectedEventId, setSelectedEventId] = useState('');

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [lastDecodedValue, setLastDecodedValue] = useState('');
  const cameraVideoRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const cameraFrameRef = useRef(0);
  const cameraRunningRef = useRef(false);

  const [eventForm, setEventForm] = useState({
    organizationId: '',
    title: '',
    category: '',
    location: '',
    startAt: '',
    endAt: '',
    description: ''
  });

  const [ticketForm, setTicketForm] = useState({
    eventId: '',
    name: '',
    price: '',
    stock: ''
  });

  const [scanForm, setScanForm] = useState({
    ticketId: '',
    gate: ''
  });

  const [liveForm, setLiveForm] = useState({
    organizationId: '',
    title: '',
    startAt: '',
    endAt: '',
    streamUrl: ''
  });

  const [contestForm, setContestForm] = useState({
    organizationId: '',
    title: '',
    category: '',
    votePrice: '',
    votesStart: '',
    votesEnd: ''
  });

  const [candidateForm, setCandidateForm] = useState({
    contestId: '',
    name: '',
    slogan: ''
  });

  const enabled = Boolean(context?.spaces?.organizer?.enabled);
  const stats = context?.resources?.organizerStats || {
    eventsCount: 0,
    ticketsCount: 0,
    livesCount: 0,
    contestsCount: 0
  };

  const organizations = useMemo(
    () =>
      Array.isArray(context?.resources?.organizerOrganizations)
        ? context.resources.organizerOrganizations
        : [],
    [context]
  );

  const selectedEvent = useMemo(
    () => eventsCatalog.find((event) => event.id === selectedEventId) || null,
    [eventsCatalog, selectedEventId]
  );

  const eventsForDisplay = useMemo(() => {
    const normalizedSearch = eventSearch.trim().toLowerCase();

    const filtered = eventsCatalog.filter((item) => {
      const matchesStatus = eventStatusFilter === 'ALL' || item.status === eventStatusFilter;

      if (!matchesStatus) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      const searchableFields = [item.title, item.location, item.shortDescription, item.organization?.name]
        .filter(Boolean)
        .map((value) => String(value).toLowerCase());

      return searchableFields.some((value) => value.includes(normalizedSearch));
    });

    const sorted = [...filtered];

    if (eventSortOrder === 'latest') {
      sorted.sort((left, right) => {
        const leftTime = new Date(left.startAt || 0).getTime();
        const rightTime = new Date(right.startAt || 0).getTime();
        return rightTime - leftTime;
      });
      return sorted;
    }

    if (eventSortOrder === 'az') {
      sorted.sort((left, right) => String(left.title || '').localeCompare(String(right.title || ''), 'fr'));
      return sorted;
    }

    sorted.sort((left, right) => {
      const leftTime = new Date(left.startAt || 0).getTime();
      const rightTime = new Date(right.startAt || 0).getTime();
      return leftTime - rightTime;
    });
    return sorted;
  }, [eventSearch, eventSortOrder, eventStatusFilter, eventsCatalog]);

  async function loadContext({ silent = false } = {}) {
    if (!silent) {
      setLoading(true);
    }

    setErrorMessage('');

    try {
      const payload = await fetchProfessionalContext();
      setContext(payload);

      if (!payload?.spaces?.organizer?.enabled) {
        setEventsCatalog([]);
        setBookings([]);
        setScanLogs([]);
        setScanSummary(EMPTY_SCAN_SUMMARY);
        return;
      }

      const eventsPayload = await listOrganizerManagedEvents({ page: 1, limit: 150 });
      const rows = Array.isArray(eventsPayload?.data) ? eventsPayload.data : [];
      setEventsCatalog(rows);

      setSelectedEventId((previous) => {
        if (previous && rows.some((event) => event.id === previous)) {
          return previous;
        }

        return rows[0]?.id || '';
      });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Impossible de charger votre espace organisateur.'));
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    void loadContext();
  }, []);

  useEffect(() => {
    if (!organizations.length) {
      return;
    }

    setEventForm((previous) => ({
      ...previous,
      organizationId: previous.organizationId || organizations[0].id
    }));

    setLiveForm((previous) => ({
      ...previous,
      organizationId: previous.organizationId || organizations[0].id
    }));

    setContestForm((previous) => ({
      ...previous,
      organizationId: previous.organizationId || organizations[0].id
    }));
  }, [organizations]);

  useEffect(() => {
    if (!eventsCatalog.length) {
      return;
    }

    setTicketForm((previous) => ({
      ...previous,
      eventId: previous.eventId || eventsCatalog[0].id
    }));
  }, [eventsCatalog]);

  useEffect(() => {
    return () => {
      stopCameraScanner();
    };
  }, []);

  useEffect(() => {
    if (activePanel !== 'tickets') {
      stopCameraScanner();
    }
  }, [activePanel]);

  useEffect(() => {
    if (!enabled) {
      stopCameraScanner();
    }
  }, [enabled]);

  function clearMessages() {
    setErrorMessage('');
    setSuccessMessage('');
  }

  function stopCameraScanner() {
    cameraRunningRef.current = false;

    if (cameraFrameRef.current) {
      window.cancelAnimationFrame(cameraFrameRef.current);
      cameraFrameRef.current = 0;
    }

    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }

    if (cameraVideoRef.current) {
      cameraVideoRef.current.pause();
      cameraVideoRef.current.srcObject = null;
    }

    setCameraActive(false);
  }

  async function startCameraScanner() {
    clearMessages();
    setCameraError('');

    if (!window?.BarcodeDetector) {
      setCameraError('Ce navigateur ne supporte pas le scan QR camera. Utilisez Chrome mobile recent.');
      return;
    }

    if (!navigator?.mediaDevices?.getUserMedia) {
      setCameraError('Camera non disponible sur cet appareil.');
      return;
    }

    if (cameraBusy || cameraActive) {
      return;
    }

    setCameraBusy(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: 'environment' }
        }
      });

      const videoElement = cameraVideoRef.current;
      if (!videoElement) {
        throw new Error('Video element unavailable');
      }

      cameraStreamRef.current = stream;
      videoElement.srcObject = stream;
      videoElement.setAttribute('playsinline', 'true');
      await videoElement.play();

      const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
      cameraRunningRef.current = true;
      setCameraActive(true);

      const detectFrame = async () => {
        if (!cameraRunningRef.current || !cameraVideoRef.current) {
          return;
        }

        try {
          const codes = await detector.detect(cameraVideoRef.current);
          const firstCode = Array.isArray(codes) ? codes[0] : null;
          const rawValue = firstCode?.rawValue || '';

          if (rawValue) {
            const ticketId = extractTicketIdFromQr(rawValue);

            if (ticketId) {
              setScanForm((previous) => ({ ...previous, ticketId }));
              setLastDecodedValue(ticketId);
              setSuccessMessage('QR detecte. Verifiez le point de controle puis validez le scan.');
              stopCameraScanner();
              setCameraBusy(false);
              return;
            }
          }
        } catch {
          // Keep scanning on transient detector errors.
        }

        cameraFrameRef.current = window.requestAnimationFrame(() => {
          void detectFrame();
        });
      };

      cameraFrameRef.current = window.requestAnimationFrame(() => {
        void detectFrame();
      });
    } catch {
      stopCameraScanner();
      setCameraError('Impossible d acceder a la camera. Verifiez les permissions du navigateur.');
    } finally {
      setCameraBusy(false);
    }
  }

  async function handleSubmitEvent(event) {
    event.preventDefault();
    clearMessages();

    if (!eventForm.organizationId || !eventForm.title || !eventForm.location || !eventForm.startAt || !eventForm.endAt) {
      setErrorMessage('Completez les informations minimales de l evenement.');
      return;
    }

    setSubmittingSection('event');

    try {
      const payload = {
        organizationId: eventForm.organizationId,
        title: eventForm.title,
        shortDescription: eventForm.category || undefined,
        location: eventForm.location,
        startAt: eventForm.startAt,
        endAt: eventForm.endAt,
        description: eventForm.description || undefined
      };

      if (editingEventId) {
        await updateOrganizerEvent(editingEventId, payload);
        setSuccessMessage('Evenement modifie avec succes.');
      } else {
        await createOrganizerEvent(payload);
        setSuccessMessage('Evenement cree avec succes.');
      }

      setEventForm((previous) => ({
        ...previous,
        title: '',
        category: '',
        location: '',
        startAt: '',
        endAt: '',
        description: ''
      }));
      setEditingEventId('');

      await loadContext({ silent: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Action evenement impossible.'));
    } finally {
      setSubmittingSection('');
    }
  }

  function handleStartEditEvent(item) {
    setEditingEventId(item.id);
    setEventForm({
      organizationId: item.organizationId || organizations[0]?.id || '',
      title: item.title || '',
      category: item.shortDescription || '',
      location: item.location || '',
      startAt: toInputDateTime(item.startAt),
      endAt: toInputDateTime(item.endAt),
      description: item.description || ''
    });
    setActivePanel('events');
    setSuccessMessage('Mode modification active pour cet evenement.');
  }

  function handleCancelEditEvent() {
    setEditingEventId('');
    setEventForm((previous) => ({
      ...previous,
      title: '',
      category: '',
      location: '',
      startAt: '',
      endAt: '',
      description: ''
    }));
  }

  async function handleArchiveEvent(eventId) {
    if (!window.confirm('Voulez-vous vraiment archiver cet evenement ?')) {
      return;
    }

    clearMessages();
    setSubmittingSection(`archive-${eventId}`);

    try {
      await deleteOrganizerEvent(eventId);
      setSuccessMessage('Evenement archive avec succes.');

      if (editingEventId === eventId) {
        handleCancelEditEvent();
      }

      await loadContext({ silent: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Archivage evenement impossible.'));
    } finally {
      setSubmittingSection('');
    }
  }

  async function handleCreateTicketType(event) {
    event.preventDefault();
    clearMessages();

    if (!ticketForm.eventId || !ticketForm.name || !ticketForm.price || !ticketForm.stock) {
      setErrorMessage('Completez les informations du ticket.');
      return;
    }

    setSubmittingSection('ticket');

    try {
      await createEventTicketType(ticketForm.eventId, {
        name: ticketForm.name,
        price: Number(ticketForm.price),
        stock: Number(ticketForm.stock)
      });

      setSuccessMessage('Type de ticket cree avec succes.');
      setTicketForm((previous) => ({
        ...previous,
        name: '',
        price: '',
        stock: ''
      }));

      await loadContext({ silent: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Creation ticket impossible.'));
    } finally {
      setSubmittingSection('');
    }
  }

  async function handleFetchBookings(eventId = selectedEventId) {
    if (!eventId) {
      setErrorMessage('Selectionnez un evenement.');
      return;
    }

    clearMessages();
    setSubmittingSection('bookings');

    try {
      const payload = await fetchEventBookings(eventId, { page: 1, limit: 100 });
      setBookings(payload.data || []);
      setSelectedEventId(eventId);
      setSuccessMessage('Liste des reservations chargee.');
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Chargement des reservations impossible.'));
    } finally {
      setSubmittingSection('');
    }
  }

  async function handleFetchScans(eventId = selectedEventId) {
    if (!eventId) {
      setErrorMessage('Selectionnez un evenement.');
      return;
    }

    clearMessages();
    setSubmittingSection('scan-list');

    try {
      const payload = await fetchEventTicketScans(eventId, { page: 1, limit: 100 });
      setScanLogs(payload.data || []);
      setScanSummary(payload.summary || EMPTY_SCAN_SUMMARY);
      setSelectedEventId(eventId);
      setSuccessMessage('Liste des tickets scannes chargee.');
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Chargement des scans impossible.'));
    } finally {
      setSubmittingSection('');
    }
  }

  async function handleScanTicket(event) {
    event.preventDefault();
    clearMessages();

    if (!scanForm.ticketId) {
      setErrorMessage('Renseignez un identifiant de billet a scanner.');
      return;
    }

    setSubmittingSection('scan');

    try {
      const payload = await scanEventTicket(scanForm.ticketId, {
        gate: scanForm.gate || undefined
      });

      setSuccessMessage(`Scan termine: ${payload.scanResult}`);
      setScanForm({ ticketId: '', gate: '' });

      if (selectedEventId) {
        await handleFetchScans(selectedEventId);
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Scan ticket impossible.'));
    } finally {
      setSubmittingSection('');
    }
  }

  async function handleCreateLive(event) {
    event.preventDefault();
    clearMessages();

    if (!liveForm.organizationId || !liveForm.title || !liveForm.startAt || !liveForm.endAt) {
      setErrorMessage('Completez les informations minimales du live.');
      return;
    }

    setSubmittingSection('live');

    try {
      await createOrganizerLive({
        organizationId: liveForm.organizationId,
        title: liveForm.title,
        startAt: liveForm.startAt,
        endAt: liveForm.endAt,
        streamUrl: liveForm.streamUrl || undefined
      });

      setSuccessMessage('Live cree avec succes.');
      setLiveForm((previous) => ({
        ...previous,
        title: '',
        startAt: '',
        endAt: '',
        streamUrl: ''
      }));

      await loadContext({ silent: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Creation live impossible.'));
    } finally {
      setSubmittingSection('');
    }
  }

  async function handleCreateContest(event) {
    event.preventDefault();
    clearMessages();

    if (!contestForm.organizationId || !contestForm.title || !contestForm.category || !contestForm.votePrice) {
      setErrorMessage('Completez les informations minimales du concours.');
      return;
    }

    setSubmittingSection('contest');

    try {
      await createOrganizerContest({
        organizationId: contestForm.organizationId,
        title: contestForm.title,
        category: contestForm.category,
        votePrice: Number(contestForm.votePrice),
        votesStart: contestForm.votesStart || undefined,
        votesEnd: contestForm.votesEnd || undefined
      });

      setSuccessMessage('Concours cree avec succes.');
      setContestForm((previous) => ({
        ...previous,
        title: '',
        category: '',
        votePrice: '',
        votesStart: '',
        votesEnd: ''
      }));

      await loadContext({ silent: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Creation concours impossible.'));
    } finally {
      setSubmittingSection('');
    }
  }

  async function handleCreateCandidate(event) {
    event.preventDefault();
    clearMessages();

    if (!candidateForm.contestId || !candidateForm.name) {
      setErrorMessage('Selectionnez un concours et un nom de candidat.');
      return;
    }

    setSubmittingSection('candidate');

    try {
      await createContestCandidate(candidateForm.contestId, {
        name: candidateForm.name,
        slogan: candidateForm.slogan || undefined
      });

      setSuccessMessage('Candidat ajoute avec succes.');
      setCandidateForm({ contestId: '', name: '', slogan: '' });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Ajout candidat impossible.'));
    } finally {
      setSubmittingSection('');
    }
  }

  if (loading) {
    return (
      <main className="section-wrapper py-8">
        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm text-slate-300 light:border-slate-200 light:bg-white light:text-slate-600">
          <p className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement de l espace organisateur...
          </p>
        </section>
      </main>
    );
  }

  if (!enabled) {
    return (
      <main className="section-wrapper py-8">
        <section className="rounded-2xl border border-amber-300/35 bg-amber-500/12 p-5 text-sm text-amber-100 light:border-amber-300 light:bg-amber-100 light:text-amber-700">
          Cet espace n est pas encore actif pour votre compte. Faites la demande depuis <a className="underline" href="/profile">votre tableau de bord</a>.
        </section>
      </main>
    );
  }

  return (
    <main className="section-wrapper space-y-6 py-8">
      <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-6 shadow-soft light:border-slate-200 light:bg-white sm:p-8">
        <h1 className="text-3xl font-bold text-white light:text-slate-900">Espace organisateur</h1>
        <p className="mt-2 text-sm text-slate-300 light:text-slate-600">
          Gerer vos evenements: creation, modification, suppression, scans tickets et informations utiles.
        </p>
      </section>

      {errorMessage ? (
        <section className="rounded-2xl border border-rose-300/35 bg-rose-500/12 p-4 text-sm text-rose-100 light:border-rose-300 light:bg-rose-100 light:text-rose-700">
          {errorMessage}
        </section>
      ) : null}

      {successMessage ? (
        <section className="rounded-2xl border border-emerald-300/35 bg-emerald-500/12 p-4 text-sm text-emerald-100 light:border-emerald-300 light:bg-emerald-100 light:text-emerald-700">
          {successMessage}
        </section>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Evenements" value={stats.eventsCount} />
        <MetricCard label="Tickets" value={stats.ticketsCount} />
        <MetricCard label="Lives" value={stats.livesCount} />
        <MetricCard label="Concours" value={stats.contestsCount} />
      </section>

      <section className="rounded-2xl border border-white/10 bg-slate-900/65 p-3 light:border-slate-200 light:bg-white">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActivePanel('events')}
            className={`h-9 rounded-xl px-3 text-xs font-semibold transition ${
              activePanel === 'events'
                ? 'bg-brand-600 text-white'
                : 'border border-white/10 bg-white/[0.03] text-slate-200 light:border-slate-300 light:bg-slate-50 light:text-slate-700'
            }`}
          >
            Evenements
          </button>
          <button
            type="button"
            onClick={() => setActivePanel('tickets')}
            className={`h-9 rounded-xl px-3 text-xs font-semibold transition ${
              activePanel === 'tickets'
                ? 'bg-brand-600 text-white'
                : 'border border-white/10 bg-white/[0.03] text-slate-200 light:border-slate-300 light:bg-slate-50 light:text-slate-700'
            }`}
          >
            Tickets & Scans
          </button>
          <button
            type="button"
            onClick={() => setActivePanel('live-contest')}
            className={`h-9 rounded-xl px-3 text-xs font-semibold transition ${
              activePanel === 'live-contest'
                ? 'bg-brand-600 text-white'
                : 'border border-white/10 bg-white/[0.03] text-slate-200 light:border-slate-300 light:bg-slate-50 light:text-slate-700'
            }`}
          >
            Lives & Concours
          </button>
        </div>
      </section>

      {activePanel === 'events' ? (
        <section className="grid gap-4 xl:grid-cols-[420px_1fr]">
          <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
            <h2 className="inline-flex items-center gap-2 text-lg font-bold text-white light:text-slate-900">
              <CalendarCheck2 className="h-5 w-5 text-blue-200 light:text-blue-700" />
              {editingEventId ? 'Modifier evenement' : 'Creer evenement'}
            </h2>
            <form className="mt-3 space-y-2.5" onSubmit={handleSubmitEvent}>
              <select
                value={eventForm.organizationId}
                onChange={(event) => setEventForm((previous) => ({ ...previous, organizationId: event.target.value }))}
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              >
                {organizations.map((organization) => (
                  <option key={organization.id} value={organization.id}>{organization.name}</option>
                ))}
              </select>
              <input
                value={eventForm.title}
                onChange={(event) => setEventForm((previous) => ({ ...previous, title: event.target.value }))}
                placeholder="Titre evenement"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <input
                value={eventForm.category}
                onChange={(event) => setEventForm((previous) => ({ ...previous, category: event.target.value }))}
                placeholder="Categorie (ex: Concerts)"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <input
                value={eventForm.location}
                onChange={(event) => setEventForm((previous) => ({ ...previous, location: event.target.value }))}
                placeholder="Lieu"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <div className="grid gap-2 md:grid-cols-2">
                <input
                  type="datetime-local"
                  value={eventForm.startAt}
                  onChange={(event) => setEventForm((previous) => ({ ...previous, startAt: event.target.value }))}
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                />
                <input
                  type="datetime-local"
                  value={eventForm.endAt}
                  onChange={(event) => setEventForm((previous) => ({ ...previous, endAt: event.target.value }))}
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </div>
              <textarea
                rows={3}
                value={eventForm.description}
                onChange={(event) => setEventForm((previous) => ({ ...previous, description: event.target.value }))}
                placeholder="Description"
                className="w-full rounded-xl border border-white/10 bg-slate-950/60 p-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={submittingSection === 'event'}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-70"
                >
                  {submittingSection === 'event'
                    ? 'Traitement...'
                    : editingEventId
                      ? 'Mettre a jour'
                      : 'Creer'}
                </button>
                {editingEventId ? (
                  <button
                    type="button"
                    onClick={handleCancelEditEvent}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.03] px-4 text-sm font-semibold text-white transition hover:bg-white/[0.1] light:border-slate-300 light:bg-slate-50 light:text-slate-700"
                  >
                    Annuler
                  </button>
                ) : null}
              </div>
            </form>
          </article>

          <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-white light:text-slate-900">Liste des evenements</h2>
                <p className="text-xs text-slate-300 light:text-slate-600">{eventsForDisplay.length} visible(s) sur {eventsCatalog.length}</p>
              </div>
            </div>

            <div className="mt-3 grid gap-2 md:grid-cols-[1fr_150px_150px]">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  value={eventSearch}
                  onChange={(event) => setEventSearch(event.target.value)}
                  placeholder="Rechercher titre, lieu ou categorie"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 pl-9 pr-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </label>
              <select
                value={eventStatusFilter}
                onChange={(event) => setEventStatusFilter(event.target.value)}
                className="h-10 rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              >
                {EVENT_STATUS_FILTERS.map((status) => (
                  <option key={status} value={status}>{getEventStatusLabel(status)}</option>
                ))}
              </select>
              <select
                value={eventSortOrder}
                onChange={(event) => setEventSortOrder(event.target.value)}
                className="h-10 rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              >
                <option value="soonest">Date proche</option>
                <option value="latest">Date recente</option>
                <option value="az">Nom A-Z</option>
              </select>
            </div>

            <div className="mt-3 max-h-[540px] space-y-3 overflow-y-auto pr-1">
              {eventsForDisplay.length === 0 ? (
                <p className="text-sm text-slate-300 light:text-slate-600">Aucun evenement avec ces filtres.</p>
              ) : (
                eventsForDisplay.map((item) => {
                  const isSelected = item.id === selectedEventId;
                  const isEditing = item.id === editingEventId;

                  return (
                    <article
                      key={item.id}
                      className={`rounded-xl border p-3 transition ${
                        isSelected || isEditing
                          ? 'border-blue-400/50 bg-blue-500/10'
                          : 'border-white/10 bg-white/[0.03] light:border-slate-200 light:bg-slate-50'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-white light:text-slate-900">{item.title}</p>
                          <p className="text-xs text-slate-300 light:text-slate-600">{formatDate(item.startAt)} - {formatDate(item.endAt)}</p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${getStatusChipClass(item.status)}`}>
                            {getEventStatusLabel(item.status)}
                          </span>
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${getPublicationChipClass(item.publicationStatus)}`}>
                            {getPublicationStatusLabel(item.publicationStatus)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 grid gap-1 text-xs text-slate-300 light:text-slate-600 md:grid-cols-3">
                        <p>Lieu: {item.location || '-'}</p>
                        <p>Categorie: {item.shortDescription || '-'}</p>
                        <p>Types tickets: {Array.isArray(item.ticketTypes) ? item.ticketTypes.length : 0}</p>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEventId(item.id);
                            setTicketForm((previous) => ({ ...previous, eventId: item.id }));
                            setSuccessMessage('Evenement actif mis a jour pour tickets/scans.');
                          }}
                          className="h-8 rounded-lg border border-white/15 bg-white/[0.03] px-3 text-xs font-semibold text-white hover:bg-white/[0.1] light:border-slate-300 light:bg-white light:text-slate-700"
                        >
                          Selectionner
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartEditEvent(item)}
                          className="h-8 rounded-lg bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700"
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEventId(item.id);
                            void handleFetchBookings(item.id);
                            setActivePanel('tickets');
                          }}
                          className="h-8 rounded-lg bg-brand-700 px-3 text-xs font-semibold text-white hover:bg-brand-800"
                        >
                          Reservations
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEventId(item.id);
                            void handleFetchScans(item.id);
                            setActivePanel('tickets');
                          }}
                          className="h-8 rounded-lg bg-brand-700 px-3 text-xs font-semibold text-white hover:bg-brand-800"
                        >
                          Tickets scannes
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleArchiveEvent(item.id)}
                          disabled={submittingSection === `archive-${item.id}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-70"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {submittingSection === `archive-${item.id}` ? 'Archivage...' : 'Supprimer'}
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </article>
        </section>
      ) : null}

      {activePanel === 'tickets' ? (
        <section className="grid gap-4 xl:grid-cols-2">
          <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
            <h2 className="inline-flex items-center gap-2 text-lg font-bold text-white light:text-slate-900">
              <Ticket className="h-5 w-5 text-blue-200 light:text-blue-700" />
              Gestion tickets
            </h2>

            <label className="mt-3 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">
              Evenement actif
            </label>
            <select
              value={selectedEventId}
              onChange={(event) => {
                setSelectedEventId(event.target.value);
                setTicketForm((previous) => ({ ...previous, eventId: event.target.value }));
              }}
              className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
            >
              <option value="">Selectionner evenement</option>
              {eventsCatalog.map((item) => (
                <option key={item.id} value={item.id}>{item.title}</option>
              ))}
            </select>

            <form className="mt-3 space-y-2.5" onSubmit={handleCreateTicketType}>
              <input
                value={ticketForm.name}
                onChange={(event) => setTicketForm((previous) => ({ ...previous, eventId: selectedEventId || previous.eventId, name: event.target.value }))}
                placeholder="Nom ticket"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <div className="grid gap-2 md:grid-cols-2">
                <input
                  value={ticketForm.price}
                  onChange={(event) => setTicketForm((previous) => ({ ...previous, price: event.target.value }))}
                  placeholder="Prix"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                />
                <input
                  value={ticketForm.stock}
                  onChange={(event) => setTicketForm((previous) => ({ ...previous, stock: event.target.value }))}
                  placeholder="Stock"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </div>
              <button
                type="submit"
                disabled={submittingSection === 'ticket'}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-70"
              >
                {submittingSection === 'ticket' ? 'Creation...' : 'Ajouter un type de ticket'}
              </button>
            </form>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleFetchBookings(selectedEventId)}
                disabled={submittingSection === 'bookings'}
                className="h-9 rounded-xl bg-brand-700 px-3 text-xs font-semibold text-white hover:bg-brand-800 disabled:opacity-70"
              >
                {submittingSection === 'bookings' ? 'Chargement...' : 'Voir reservations'}
              </button>
              <button
                type="button"
                onClick={() => void handleFetchScans(selectedEventId)}
                disabled={submittingSection === 'scan-list'}
                className="h-9 rounded-xl bg-brand-700 px-3 text-xs font-semibold text-white hover:bg-brand-800 disabled:opacity-70"
              >
                {submittingSection === 'scan-list' ? 'Chargement...' : 'Voir tickets scannes'}
              </button>
            </div>

            <h3 className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white light:text-slate-900">
              <QrCode className="h-4 w-4 text-blue-200 light:text-blue-700" />
              Scanner ticket
            </h3>

            <div className="mt-2 rounded-xl border border-white/10 bg-slate-950/45 p-3 light:border-slate-300 light:bg-slate-50">
              <div className="flex flex-wrap gap-2">
                {!cameraActive ? (
                  <button
                    type="button"
                    onClick={() => void startCameraScanner()}
                    disabled={cameraBusy}
                    className="inline-flex h-9 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-70"
                  >
                    <Camera className="h-4 w-4" />
                    {cameraBusy ? 'Ouverture camera...' : 'Scanner avec camera'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopCameraScanner}
                    className="inline-flex h-9 items-center gap-1 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-500"
                  >
                    <CameraOff className="h-4 w-4" />
                    Arreter camera
                  </button>
                )}
                <span className="inline-flex items-center rounded-lg border border-white/10 px-2 py-1 text-[11px] text-slate-300 light:border-slate-300 light:text-slate-600">
                  Ouvrez cette page depuis votre telephone pour scanner un QR ticket.
                </span>
              </div>

              {cameraError ? (
                <p className="mt-2 text-xs text-rose-300 light:text-rose-700">{cameraError}</p>
              ) : null}

              <video
                ref={cameraVideoRef}
                autoPlay
                muted
                playsInline
                className={`mt-3 w-full rounded-lg border border-white/10 bg-black object-cover light:border-slate-300 ${
                  cameraActive ? 'aspect-video' : 'hidden'
                }`}
              />

              {lastDecodedValue ? (
                <p className="mt-2 text-xs text-emerald-300 light:text-emerald-700">
                  Dernier QR detecte: <span className="font-semibold">{lastDecodedValue}</span>
                </p>
              ) : null}
            </div>

            <form className="mt-2 space-y-2.5" onSubmit={handleScanTicket}>
              <input
                value={scanForm.ticketId}
                onChange={(event) => setScanForm((previous) => ({ ...previous, ticketId: event.target.value }))}
                placeholder="ID ticket (auto rempli apres scan camera)"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <input
                value={scanForm.gate}
                onChange={(event) => setScanForm((previous) => ({ ...previous, gate: event.target.value }))}
                placeholder="Point de controle"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <button
                type="submit"
                disabled={submittingSection === 'scan'}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-70"
              >
                {submittingSection === 'scan' ? 'Scan...' : 'Scanner'}
              </button>
            </form>
          </article>

          <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
            <h2 className="text-lg font-bold text-white light:text-slate-900">
              Infos evenement: {selectedEvent?.title || '-'}
            </h2>

            <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
              <MetricCard label="Valides" value={scanSummary.valid} />
              <MetricCard label="Deja utilises" value={scanSummary.alreadyUsed} />
              <MetricCard label="Annules" value={scanSummary.cancelled} />
              <MetricCard label="Expires" value={scanSummary.expired} />
              <MetricCard label="Invalides" value={scanSummary.invalid} />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-white light:text-slate-900">Reservations</h3>
            <div className="mt-2 max-h-40 space-y-2 overflow-y-auto">
              {bookings.length === 0 ? (
                <p className="text-xs text-slate-300 light:text-slate-600">Aucune reservation chargee.</p>
              ) : (
                bookings.map((booking) => {
                  const attendeeName =
                    `${booking.owner?.profile?.firstName || ''} ${booking.owner?.profile?.lastName || ''}`.trim() ||
                    booking.owner?.email ||
                    'Participant';

                  return (
                    <article key={booking.id} className="rounded-lg border border-white/10 bg-slate-950/35 p-2 text-xs light:border-slate-300 light:bg-white">
                      <p className="font-semibold text-white light:text-slate-900">{attendeeName}</p>
                      <p className="text-slate-400 light:text-slate-500">ID ticket: {booking.id}</p>
                      <p className="text-slate-400 light:text-slate-500">Type: {booking.eventTicketType?.name || '-'}</p>
                      <p className="text-slate-400 light:text-slate-500">Statut: {booking.status}</p>
                    </article>
                  );
                })
              )}
            </div>

            <h3 className="mt-4 text-sm font-semibold text-white light:text-slate-900">Tickets scannes</h3>
            <div className="mt-2 max-h-40 space-y-2 overflow-y-auto">
              {scanLogs.length === 0 ? (
                <p className="text-xs text-slate-300 light:text-slate-600">Aucun scan charge.</p>
              ) : (
                scanLogs.map((scan) => {
                  const scannerName =
                    `${scan.scanner?.profile?.firstName || ''} ${scan.scanner?.profile?.lastName || ''}`.trim() ||
                    scan.scanner?.email ||
                    'Systeme';

                  return (
                    <article key={scan.id} className="rounded-lg border border-white/10 bg-slate-950/35 p-2 text-xs light:border-slate-300 light:bg-white">
                      <p className="font-semibold text-white light:text-slate-900">{scan.ticket?.beneficiaryName || scan.ticket?.beneficiaryEmail || 'Participant'}</p>
                      <p className="text-slate-400 light:text-slate-500">Resultat: {scan.scanResult}</p>
                      <p className="text-slate-400 light:text-slate-500">Point de controle: {scan.gate || '-'}</p>
                      <p className="text-slate-400 light:text-slate-500">Scanner: {scannerName}</p>
                      <p className="text-slate-400 light:text-slate-500">Date: {formatDate(scan.scannedAt)}</p>
                    </article>
                  );
                })
              )}
            </div>
          </article>
        </section>
      ) : null}

      {activePanel === 'live-contest' ? (
        <section className="grid gap-4 xl:grid-cols-2">
          <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
            <h2 className="inline-flex items-center gap-2 text-lg font-bold text-white light:text-slate-900">
              <MicVocal className="h-5 w-5 text-blue-200 light:text-blue-700" />
              Creer live
            </h2>
            <form className="mt-3 space-y-2.5" onSubmit={handleCreateLive}>
              <select
                value={liveForm.organizationId}
                onChange={(event) => setLiveForm((previous) => ({ ...previous, organizationId: event.target.value }))}
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              >
                {organizations.map((organization) => (
                  <option key={organization.id} value={organization.id}>{organization.name}</option>
                ))}
              </select>
              <input
                value={liveForm.title}
                onChange={(event) => setLiveForm((previous) => ({ ...previous, title: event.target.value }))}
                placeholder="Titre live"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <div className="grid gap-2 md:grid-cols-2">
                <input
                  type="datetime-local"
                  value={liveForm.startAt}
                  onChange={(event) => setLiveForm((previous) => ({ ...previous, startAt: event.target.value }))}
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                />
                <input
                  type="datetime-local"
                  value={liveForm.endAt}
                  onChange={(event) => setLiveForm((previous) => ({ ...previous, endAt: event.target.value }))}
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </div>
              <input
                value={liveForm.streamUrl}
                onChange={(event) => setLiveForm((previous) => ({ ...previous, streamUrl: event.target.value }))}
                placeholder="URL stream (optionnel)"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <button
                type="submit"
                disabled={submittingSection === 'live'}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-70"
              >
                {submittingSection === 'live' ? 'Creation...' : 'Creer live'}
              </button>
            </form>
          </article>

          <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
            <h2 className="inline-flex items-center gap-2 text-lg font-bold text-white light:text-slate-900">
              <Trophy className="h-5 w-5 text-blue-200 light:text-blue-700" />
              Creer concours
            </h2>
            <form className="mt-3 space-y-2.5" onSubmit={handleCreateContest}>
              <select
                value={contestForm.organizationId}
                onChange={(event) => setContestForm((previous) => ({ ...previous, organizationId: event.target.value }))}
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              >
                {organizations.map((organization) => (
                  <option key={organization.id} value={organization.id}>{organization.name}</option>
                ))}
              </select>
              <input
                value={contestForm.title}
                onChange={(event) => setContestForm((previous) => ({ ...previous, title: event.target.value }))}
                placeholder="Titre concours"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <input
                value={contestForm.category}
                onChange={(event) => setContestForm((previous) => ({ ...previous, category: event.target.value }))}
                placeholder="Categorie"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <input
                value={contestForm.votePrice}
                onChange={(event) => setContestForm((previous) => ({ ...previous, votePrice: event.target.value }))}
                placeholder="Prix vote"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <div className="grid gap-2 md:grid-cols-2">
                <input
                  type="datetime-local"
                  value={contestForm.votesStart}
                  onChange={(event) => setContestForm((previous) => ({ ...previous, votesStart: event.target.value }))}
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                />
                <input
                  type="datetime-local"
                  value={contestForm.votesEnd}
                  onChange={(event) => setContestForm((previous) => ({ ...previous, votesEnd: event.target.value }))}
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </div>
              <button
                type="submit"
                disabled={submittingSection === 'contest'}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-70"
              >
                {submittingSection === 'contest' ? 'Creation...' : 'Creer concours'}
              </button>
            </form>

            <form className="mt-4 space-y-2.5" onSubmit={handleCreateCandidate}>
              <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-white light:text-slate-900">
                <Users className="h-4 w-4 text-blue-200 light:text-blue-700" />
                Ajouter candidat
              </h3>
              <input
                value={candidateForm.contestId}
                onChange={(event) => setCandidateForm((previous) => ({ ...previous, contestId: event.target.value }))}
                placeholder="Contest ID"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <input
                value={candidateForm.name}
                onChange={(event) => setCandidateForm((previous) => ({ ...previous, name: event.target.value }))}
                placeholder="Nom candidat"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <input
                value={candidateForm.slogan}
                onChange={(event) => setCandidateForm((previous) => ({ ...previous, slogan: event.target.value }))}
                placeholder="Slogan"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <button
                type="submit"
                disabled={submittingSection === 'candidate'}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-700 px-4 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:opacity-70"
              >
                {submittingSection === 'candidate' ? 'Ajout...' : 'Ajouter candidat'}
              </button>
            </form>
          </article>
        </section>
      ) : null}

      <section className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
        <p className="text-xs text-slate-300 light:text-slate-600">
          Organisation active: {eventForm.organizationId || organizations[0]?.id || 'Aucune'}
        </p>
        <p className="mt-1 text-xs text-slate-300 light:text-slate-600">
          Evenement selectionne: {selectedEvent?.title || 'Aucun'}
        </p>
      </section>
    </main>
  );
}
