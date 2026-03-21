import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  CameraOff,
  CalendarCheck2,
  Clock3,
  Layers3,
  Loader2,
  MicVocal,
  QrCode,
  RefreshCw,
  Search,
  Ticket,
  Trash2,
  Trophy,
  Users
} from 'lucide-react';
import { ApiError } from '../lib/apiClient';
import { ORGANIZER_NAV_ITEMS } from '../data/organizerNav';
import {
  createContestCandidate,
  createEventTicketType,
  createOrganizerContest,
  createOrganizerEvent,
  createOrganizerLive,
  deleteEventTicketType,
  deleteOrganizerEvent,
  fetchEventBookings,
  fetchEventTicketScans,
  fetchEventTicketTypes,
  fetchProfessionalContext,
  listOrganizerContests,
  listOrganizerLives,
  listOrganizerManagedEvents,
  scanEventTicket,
  scanEventTicketByQr,
  updateEventTicketType,
  updateOrganizerEvent
} from '../lib/accountClient';
import {
  DangerButton,
  FormSection,
  OrganizerActionBar,
  OrganizerEmptyState,
  OrganizerPageHeader,
  OrganizerSectionCard,
  OrganizerStatsRow,
  ORGANIZER_FIELD_CLASS,
  ORGANIZER_TEXTAREA_CLASS,
  PrimaryButton,
  SecondaryButton,
  StatusBadge
} from '../components/organizer/OrganizerUI';

const EMPTY_SCAN_SUMMARY = {
  valid: 0,
  alreadyUsed: 0,
  cancelled: 0,
  expired: 0,
  invalid: 0
};

const EVENT_STATUS_FILTERS = ['ALL', 'DRAFT', 'SCHEDULED', 'ONGOING', 'COMPLETED', 'CANCELLED'];
const EVENT_FORM_STATUSES = ['DRAFT', 'SCHEDULED', 'ONGOING', 'COMPLETED', 'CANCELLED'];
const EVENT_FORM_PUBLICATION_STATUSES = ['DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'ARCHIVED', 'REJECTED'];

function isOrganizerView(view) {
  return ORGANIZER_NAV_ITEMS.some((item) => item.id === view);
}

function getOrganizerViewFromLocation() {
  const normalizedPath = window.location.pathname.replace(/\/$/, '');
  const [, rootSegment, viewSegment] = normalizedPath.split('/');

  if (rootSegment === 'organizer-space' && isOrganizerView(viewSegment)) {
    return viewSegment;
  }

  const params = new URLSearchParams(window.location.search);
  const legacyView = String(params.get('view') || '').trim().toLowerCase();

  if (isOrganizerView(legacyView)) {
    return legacyView;
  }

  return 'dashboard';
}

function getOrganizerEventIdFromLocation() {
  const params = new URLSearchParams(window.location.search);
  return String(params.get('eventId') || '').trim();
}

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

function getStatusTone(status) {
  if (status === 'SCHEDULED') {
    return 'success';
  }

  if (status === 'ONGOING') {
    return 'info';
  }

  if (status === 'COMPLETED') {
    return 'neutral';
  }

  if (status === 'CANCELLED') {
    return 'danger';
  }

  return 'warning';
}

function getPublicationTone(status) {
  if (status === 'PUBLISHED') {
    return 'success';
  }

  if (status === 'ARCHIVED') {
    return 'neutral';
  }

  if (status === 'REJECTED') {
    return 'danger';
  }

  return 'info';
}

function getStatusChipClass(status) {
  const tone = getStatusTone(status);
  if (tone === 'success') return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 light:border-emerald-200 light:bg-emerald-50 light:text-emerald-700';
  if (tone === 'info') return 'border-blue-500/30 bg-blue-500/10 text-blue-400 light:border-blue-200 light:bg-blue-50 light:text-blue-700';
  if (tone === 'danger') return 'border-rose-500/30 bg-rose-500/10 text-rose-400 light:border-rose-200 light:bg-rose-50 light:text-rose-700';
  if (tone === 'warning') return 'border-amber-500/30 bg-amber-500/10 text-amber-400 light:border-amber-200 light:bg-amber-50 light:text-amber-700';
  return 'border-white/10 bg-white/5 text-slate-400 light:border-slate-200 light:bg-slate-50 light:text-slate-600';
}

function getPublicationChipClass(status) {
  const tone = getPublicationTone(status);
  if (tone === 'success') return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 light:border-emerald-200 light:bg-emerald-50 light:text-emerald-700';
  if (tone === 'danger') return 'border-rose-500/30 bg-rose-500/10 text-rose-400 light:border-rose-200 light:bg-rose-50 light:text-rose-700';
  if (tone === 'neutral') return 'border-white/10 bg-white/5 text-slate-400 light:border-slate-200 light:bg-slate-50 light:text-slate-600';
  return 'border-blue-500/30 bg-blue-500/10 text-blue-400 light:border-blue-200 light:bg-blue-50 light:text-blue-700';
}

function getEventStatusLabel(status) {
  return EVENT_STATUS_LABELS[status] || status;
}

function getPublicationStatusLabel(status) {
  return PUBLICATION_STATUS_LABELS[status] || status;
}

function formatMoney(value, currency = 'XOF') {
  const numberValue = Number(value);

  if (!Number.isFinite(numberValue)) {
    return '-';
  }

  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  }).format(numberValue);
}

function extractTicketIdFromQr(rawValue) {
  const value = (rawValue || '').trim();

  if (!value) {
    return '';
  }

  if (value.startsWith('{')) {
    try {
      const parsed = JSON.parse(value);
      if (typeof parsed?.qrCode === 'string' && parsed.qrCode.trim()) {
        return parsed.qrCode.trim();
      }

      if (typeof parsed?.qr_code === 'string' && parsed.qr_code.trim()) {
        return parsed.qr_code.trim();
      }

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
      asUrl.searchParams.get('qrCode') ||
      asUrl.searchParams.get('qr_code') ||
      asUrl.searchParams.get('code') ||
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

function buildDefaultEventForm(organizationId = '') {
  return {
    organizationId,
    title: '',
    slug: '',
    category: '',
    location: '',
    timezone: 'Africa/Porto-Novo',
    startAt: '',
    endAt: '',
    bannerImageUrl: '',
    capacity: '',
    description: '',
    status: 'SCHEDULED',
    publicationStatus: 'PUBLISHED'
  };
}

function toIsoDateTime(value) {
  if (!value) {
    return undefined;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  return parsed.toISOString();
}

function parseDecimalInput(value) {
  const normalized = String(value || '')
    .trim()
    .replace(/\s+/g, '')
    .replace(',', '.');

  if (!normalized) {
    return Number.NaN;
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function parsePositiveIntegerInput(value) {
  const normalized = String(value || '').trim();

  if (!/^\d+$/.test(normalized)) {
    return Number.NaN;
  }

  const parsed = Number(normalized);
  return Number.isInteger(parsed) ? parsed : Number.NaN;
}

export default function OrganizerSpacePage() {
  const [context, setContext] = useState(null);
  const [eventsCatalog, setEventsCatalog] = useState([]);
  const [livesCatalog, setLivesCatalog] = useState([]);
  const [contestsCatalog, setContestsCatalog] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [scanLogs, setScanLogs] = useState([]);
  const [scanSummary, setScanSummary] = useState(EMPTY_SCAN_SUMMARY);
  const [loadingPrograms, setLoadingPrograms] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [activeView, setActiveView] = useState(() => getOrganizerViewFromLocation());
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

  const [eventForm, setEventForm] = useState(() => buildDefaultEventForm());

  const [ticketTypes, setTicketTypes] = useState([]);
  const [editingTicketTypeId, setEditingTicketTypeId] = useState('');
  const [loadingTicketTypes, setLoadingTicketTypes] = useState(false);

  const [ticketForm, setTicketForm] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    maxPerUser: '',
    publicationStatus: 'PUBLISHED'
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

  const activeOrganization = useMemo(
    () => organizations.find((organization) => organization.id === eventForm.organizationId) || organizations[0] || null,
    [eventForm.organizationId, organizations]
  );

  const selectedEvent = useMemo(
    () => eventsCatalog.find((event) => event.id === selectedEventId) || null,
    [eventsCatalog, selectedEventId]
  );

  const activeNavigationItem = useMemo(
    () => ORGANIZER_NAV_ITEMS.find((item) => item.id === activeView) || ORGANIZER_NAV_ITEMS[0],
    [activeView]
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

  const dashboardInsights = useMemo(() => {
    const now = Date.now();

    const draftEvents = eventsCatalog.filter(
      (item) => item.publicationStatus === 'DRAFT' || item.publicationStatus === 'PENDING_REVIEW'
    ).length;

    const upcomingEvents = eventsCatalog.filter((item) => {
      const start = new Date(item.startAt || 0).getTime();
      return Number.isFinite(start) && start > now && item.status !== 'CANCELLED';
    }).length;

    const liveOnAir = livesCatalog.filter((item) => {
      const status = String(item.status || '').toUpperCase();
      return status === 'ONGOING' || status === 'LIVE' || status === 'ACTIVE';
    }).length;

    const votingOpen = contestsCatalog.filter((item) => {
      const start = item.votesStart ? new Date(item.votesStart).getTime() : 0;
      const end = item.votesEnd ? new Date(item.votesEnd).getTime() : Number.POSITIVE_INFINITY;
      return start && start <= now && end >= now;
    }).length;

    return {
      draftEvents,
      upcomingEvents,
      liveOnAir,
      votingOpen
    };
  }, [contestsCatalog, eventsCatalog, livesCatalog]);

  const recentEvents = useMemo(
    () =>
      [...eventsCatalog]
        .sort((left, right) => new Date(right.createdAt || right.startAt || 0).getTime() - new Date(left.createdAt || left.startAt || 0).getTime())
        .slice(0, 4),
    [eventsCatalog]
  );

  const recentLives = useMemo(
    () =>
      [...livesCatalog]
        .sort((left, right) => new Date(right.createdAt || right.startAt || 0).getTime() - new Date(left.createdAt || left.startAt || 0).getTime())
        .slice(0, 5),
    [livesCatalog]
  );

  const recentContests = useMemo(
    () =>
      [...contestsCatalog]
        .sort(
          (left, right) =>
            new Date(right.createdAt || right.votesStart || 0).getTime() -
            new Date(left.createdAt || left.votesStart || 0).getTime()
        )
        .slice(0, 5),
    [contestsCatalog]
  );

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
        setLivesCatalog([]);
        setContestsCatalog([]);
        setBookings([]);
        setScanLogs([]);
        setScanSummary(EMPTY_SCAN_SUMMARY);
        return;
      }

      setLoadingPrograms(true);

      const [eventsResult, livesResult, contestsResult] = await Promise.allSettled([
        listOrganizerManagedEvents({ page: 1, limit: 150 }),
        listOrganizerLives({ page: 1, limit: 80 }),
        listOrganizerContests({ page: 1, limit: 80 })
      ]);

      const rows =
        eventsResult.status === 'fulfilled' && Array.isArray(eventsResult.value?.data)
          ? eventsResult.value.data
          : [];
      const livesRows =
        livesResult.status === 'fulfilled' && Array.isArray(livesResult.value?.data)
          ? livesResult.value.data
          : [];
      const contestsRows =
        contestsResult.status === 'fulfilled' && Array.isArray(contestsResult.value?.data)
          ? contestsResult.value.data
          : [];

      setEventsCatalog(rows);
      setLivesCatalog(livesRows);
      setContestsCatalog(contestsRows);

      setSelectedEventId((previous) => {
        if (previous && rows.some((event) => event.id === previous)) {
          return previous;
        }

        return rows[0]?.id || '';
      });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Impossible de charger votre espace organisateur.'));
    } finally {
      setLoadingPrograms(false);
      if (!silent) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    void loadContext();
  }, []);

  useEffect(() => {
    const normalizedView = getOrganizerViewFromLocation();
    const params = new URLSearchParams(window.location.search);

    if (params.has('view')) {
      params.delete('view');
    }

    const nextPath = `/organizer-space/${normalizedView}`;
    const nextSearch = params.toString();
    const expectedUrl = nextSearch ? `${nextPath}?${nextSearch}` : nextPath;
    const currentUrl = `${window.location.pathname}${window.location.search}`;

    if (currentUrl !== expectedUrl) {
      window.history.replaceState({}, '', expectedUrl);
    }

    setActiveView(normalizedView);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const nextView = getOrganizerViewFromLocation();
      setActiveView(nextView);

      const eventIdFromUrl = getOrganizerEventIdFromLocation();
      if (eventIdFromUrl) {
        setSelectedEventId(eventIdFromUrl);
      }
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    if (!organizations.length) {
      return;
    }

    setEventForm((previous) => ({
      ...previous,
      organizationId: previous.organizationId || organizations[0].id,
      timezone: previous.timezone || 'Africa/Porto-Novo'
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

    const eventIdFromUrl = getOrganizerEventIdFromLocation();

    if (!eventIdFromUrl) {
      return;
    }

    if (eventsCatalog.some((event) => event.id === eventIdFromUrl)) {
      setSelectedEventId(eventIdFromUrl);
    }
  }, [eventsCatalog]);

  useEffect(() => {
    if (selectedEventId && activeView === 'tickets') {
      void loadTicketTypes(selectedEventId);
    }
  }, [selectedEventId, activeView]);

  useEffect(() => {
    return () => {
      stopCameraScanner();
    };
  }, []);

  useEffect(() => {
    if (activeView !== 'tickets') {
      stopCameraScanner();
    }
  }, [activeView]);

  useEffect(() => {
    if (!enabled) {
      stopCameraScanner();
    }
  }, [enabled]);

  function clearMessages() {
    setErrorMessage('');
    setSuccessMessage('');
  }

  function navigateToView(viewId, options = {}) {
    const normalizedView = isOrganizerView(viewId) ? viewId : 'dashboard';
    const params = new URLSearchParams(window.location.search);

    if (options.eventId) {
      params.set('eventId', options.eventId);
    } else if (normalizedView !== 'tickets') {
      params.delete('eventId');
    }

    if (params.has('view')) {
      params.delete('view');
    }

    const nextPath = `/organizer-space/${normalizedView}`;
    const nextSearch = params.toString();

    window.history.pushState({}, '', nextSearch ? `${nextPath}?${nextSearch}` : nextPath);
    setActiveView(normalizedView);

    if (options.eventId) {
      setSelectedEventId(options.eventId);
    }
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

  async function loadTicketTypes(eventId) {
    if (!eventId) return;
    setLoadingTicketTypes(true);
    try {
      const types = await fetchEventTicketTypes(eventId);
      setTicketTypes(types);
    } catch {
      setTicketTypes([]);
    } finally {
      setLoadingTicketTypes(false);
    }
  }

  function handleStartEditTicketType(type) {
    setEditingTicketTypeId(type.id);
    setTicketForm({
      name: type.name || '',
      description: type.description || '',
      price: type.price == null ? '' : String(type.price),
      stock: type.stock == null ? '' : String(type.stock),
      maxPerUser: type.maxPerUser == null ? '' : String(type.maxPerUser),
      publicationStatus: type.publicationStatus || 'PUBLISHED'
    });
    clearMessages();
  }

  function handleCancelEditTicketType() {
    setEditingTicketTypeId('');
    setTicketForm({ name: '', description: '', price: '', stock: '', maxPerUser: '', publicationStatus: 'PUBLISHED' });
    clearMessages();
  }

  async function handleDeleteTicketType(typeId) {
    if (!window.confirm('Archiver ce type de ticket ?')) return;
    clearMessages();
    setSubmittingSection(`del-tt-${typeId}`);
    try {
      await deleteEventTicketType(selectedEventId, typeId);
      setSuccessMessage('Type de ticket archive.');
      if (editingTicketTypeId === typeId) handleCancelEditTicketType();
      await loadTicketTypes(selectedEventId);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Archivage du type de ticket impossible.'));
    } finally {
      setSubmittingSection('');
    }
  }

  async function handleSubmitEvent(event) {
    event.preventDefault();
    clearMessages();

    const title = eventForm.title.trim();
    const location = eventForm.location.trim();
    const shortDescription = eventForm.category.trim();
    const slug = eventForm.slug.trim();
    const timezone = eventForm.timezone.trim() || 'Africa/Porto-Novo';
    const bannerImageUrl = eventForm.bannerImageUrl.trim();
    const description = eventForm.description.trim();
    const startAt = toIsoDateTime(eventForm.startAt);
    const endAt = toIsoDateTime(eventForm.endAt);
    const capacity = eventForm.capacity ? Number(eventForm.capacity) : undefined;

    if (!eventForm.organizationId || !title || !location || !startAt || !endAt) {
      setErrorMessage('Completez les informations minimales de l evenement.');
      return;
    }

    if (new Date(endAt).getTime() <= new Date(startAt).getTime()) {
      setErrorMessage('La date de fin doit etre strictement apres la date de debut.');
      return;
    }

    if (capacity !== undefined && (!Number.isFinite(capacity) || capacity <= 0)) {
      setErrorMessage('La capacite doit etre un nombre positif.');
      return;
    }

    setSubmittingSection('event');

    try {
      const payload = {
        title,
        slug: slug || undefined,
        shortDescription: shortDescription || undefined,
        location,
        timezone,
        startAt,
        endAt,
        bannerImageUrl: bannerImageUrl || undefined,
        capacity,
        description: description || undefined,
        status: eventForm.status,
        publicationStatus: eventForm.publicationStatus
      };

      if (editingEventId) {
        await updateOrganizerEvent(editingEventId, payload);
        setSuccessMessage('Evenement modifie avec succes.');
      } else {
        await createOrganizerEvent({
          organizationId: eventForm.organizationId,
          ...payload
        });
        setSuccessMessage('Evenement cree avec succes.');
      }

      setEventForm(buildDefaultEventForm(eventForm.organizationId));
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
      slug: item.slug || '',
      category: item.shortDescription || '',
      location: item.location || '',
      timezone: item.timezone || 'Africa/Porto-Novo',
      startAt: toInputDateTime(item.startAt),
      endAt: toInputDateTime(item.endAt),
      bannerImageUrl: item.bannerImageUrl || '',
      capacity: item.capacity == null ? '' : String(item.capacity),
      description: item.description || '',
      status: item.status || 'SCHEDULED',
      publicationStatus: item.publicationStatus || 'PUBLISHED'
    });
    navigateToView('events');
    setSuccessMessage('Mode modification active pour cet evenement.');
  }

  function handleCancelEditEvent() {
    setEditingEventId('');
    setEventForm((previous) => buildDefaultEventForm(previous.organizationId || organizations[0]?.id || ''));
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

    if (!selectedEventId) {
      setErrorMessage('Selectionnez un evenement avant de creer un ticket.');
      return;
    }

    const ticketName = ticketForm.name.trim();
    const parsedPrice = parseDecimalInput(ticketForm.price);
    const parsedStock = parsePositiveIntegerInput(ticketForm.stock);
    const parsedMaxPerUser = ticketForm.maxPerUser ? parsePositiveIntegerInput(ticketForm.maxPerUser) : undefined;

    if (ticketName.length < 2) {
      setErrorMessage('Le nom du type de ticket doit contenir au moins 2 caracteres.');
      return;
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setErrorMessage('Le prix du ticket doit etre un nombre valide (0 ou plus).');
      return;
    }

    if (!editingTicketTypeId && (!Number.isInteger(parsedStock) || parsedStock <= 0)) {
      setErrorMessage('Le stock doit etre un entier positif.');
      return;
    }

    if (parsedMaxPerUser !== undefined && (!Number.isInteger(parsedMaxPerUser) || parsedMaxPerUser <= 0)) {
      setErrorMessage('Le maximum par utilisateur doit etre un entier positif.');
      return;
    }

    setSubmittingSection('ticket');

    try {
      const payload = {
        name: ticketName,
        description: ticketForm.description.trim() || undefined,
        price: parsedPrice,
        stock: parsedStock || undefined,
        maxPerUser: parsedMaxPerUser,
        publicationStatus: ticketForm.publicationStatus || 'PUBLISHED'
      };

      if (editingTicketTypeId) {
        await updateEventTicketType(selectedEventId, editingTicketTypeId, payload);
        setSuccessMessage('Type de ticket modifie avec succes.');
        setEditingTicketTypeId('');
      } else {
        await createEventTicketType(selectedEventId, { ...payload, stock: parsedStock });
        setSuccessMessage('Type de ticket cree avec succes.');
      }

      setTicketForm({ name: '', description: '', price: '', stock: '', maxPerUser: '', publicationStatus: 'PUBLISHED' });
      await loadTicketTypes(selectedEventId);
      await loadContext({ silent: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Sauvegarde ticket impossible.'));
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

    const rawValue = scanForm.ticketId.trim();
    if (!rawValue) {
      setErrorMessage('Renseignez un code QR ou identifiant de billet a scanner.');
      return;
    }

    setSubmittingSection('scan');

    try {
      let payload;
      // Try QR code scan first (qrCode field), fall back to legacy ticketId scan
      try {
        payload = await scanEventTicketByQr(rawValue, { gate: scanForm.gate || undefined });
      } catch {
        payload = await scanEventTicket(rawValue, { gate: scanForm.gate || undefined });
      }

      setSuccessMessage(`Scan termine: ${payload.scanResult}`);
      setScanForm({ ticketId: '', gate: '' });
      setLastDecodedValue('');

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
      await loadContext({ silent: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Ajout candidat impossible.'));
    } finally {
      setSubmittingSection('');
    }
  }

  const fieldLabelClass = 'text-xs font-semibold uppercase tracking-[0.12em] text-slate-400 light:text-slate-500';
  const miniSurfaceClass = 'rounded-2xl border border-white/10 bg-white/[0.03] p-3 light:border-slate-200 light:bg-slate-50';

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
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/75 shadow-soft light:border-slate-200 light:bg-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(239,68,68,0.35),transparent_55%)]" />
        <div className="relative p-6 sm:p-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-200 light:border-slate-300 light:bg-slate-50 light:text-slate-700">
            <CalendarCheck2 className="h-3.5 w-3.5" />
            Console organisateur
          </span>

          <h1 className="mt-4 text-3xl font-bold text-white light:text-slate-900 sm:text-4xl">Espace organisateur</h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-300 light:text-slate-600 sm:text-base">
            Pilotez vos evenements de bout en bout: creation, edition, archivage, tickets, scans et activations live.
          </p>

          <div className="mt-5 grid gap-3 lg:grid-cols-3">
            <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 light:border-slate-300 light:bg-slate-50">
              <p className="text-xs uppercase tracking-[0.12em] text-slate-400 light:text-slate-500">Organisation active</p>
              <p className="mt-1.5 text-sm font-semibold text-white light:text-slate-900">{activeOrganization?.name || 'Aucune'}</p>
            </article>
            <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 light:border-slate-300 light:bg-slate-50">
              <p className="text-xs uppercase tracking-[0.12em] text-slate-400 light:text-slate-500">Evenement selectionne</p>
              <p className="mt-1.5 text-sm font-semibold text-white light:text-slate-900">{selectedEvent?.title || 'Aucun'}</p>
            </article>
            <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 light:border-slate-300 light:bg-slate-50">
              <p className="text-xs uppercase tracking-[0.12em] text-slate-400 light:text-slate-500">Page active</p>
              <p className="mt-1.5 text-sm font-semibold text-white light:text-slate-900">{activeNavigationItem.title}</p>
              <p className="mt-0.5 text-xs text-slate-300 light:text-slate-600">{activeNavigationItem.subtitle}</p>
            </article>
          </div>
        </div>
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

      {activeView === 'dashboard' ? (
        <section className="grid gap-4 xl:grid-cols-3">
          <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
            <h2 className="text-lg font-bold text-white light:text-slate-900">Resume rapide</h2>
            <p className="mt-1 text-sm text-slate-300 light:text-slate-600">
              Retrouvez vos KPI puis ouvrez chaque module sur sa propre page de gestion.
            </p>
            <div className="mt-4 space-y-2 text-sm text-slate-300 light:text-slate-600">
              <p>Organisation: <span className="font-semibold text-white light:text-slate-900">{activeOrganization?.name || 'Aucune'}</span></p>
              <p>Evenement actif: <span className="font-semibold text-white light:text-slate-900">{selectedEvent?.title || 'Aucun'}</span></p>
              <p>Catalogue evenement: <span className="font-semibold text-white light:text-slate-900">{eventsCatalog.length}</span></p>
            </div>
          </article>

          <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
            <h2 className="text-lg font-bold text-white light:text-slate-900">Actions prioritaires</h2>
            <div className="mt-4 grid gap-2">
              <button
                type="button"
                onClick={() => navigateToView('events')}
                className="h-10 rounded-xl bg-brand-600 px-3 text-left text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Gerer les evenements
              </button>
              <button
                type="button"
                onClick={() => navigateToView('tickets')}
                className="h-10 rounded-xl border border-white/15 bg-white/[0.03] px-3 text-left text-sm font-semibold text-white transition hover:bg-white/[0.1] light:border-slate-300 light:bg-slate-50 light:text-slate-700"
              >
                Gerer tickets et scans
              </button>
              <button
                type="button"
                onClick={() => navigateToView('lives')}
                className="h-10 rounded-xl border border-white/15 bg-white/[0.03] px-3 text-left text-sm font-semibold text-white transition hover:bg-white/[0.1] light:border-slate-300 light:bg-slate-50 light:text-slate-700"
              >
                Planifier un live
              </button>
              <button
                type="button"
                onClick={() => navigateToView('contests')}
                className="h-10 rounded-xl border border-white/15 bg-white/[0.03] px-3 text-left text-sm font-semibold text-white transition hover:bg-white/[0.1] light:border-slate-300 light:bg-slate-50 light:text-slate-700"
              >
                Lancer un concours
              </button>
            </div>
          </article>

          <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
            <h2 className="text-lg font-bold text-white light:text-slate-900">Conseil</h2>
            <p className="mt-2 text-sm text-slate-300 light:text-slate-600">
              Ce dashboard reste volontairement leger: chaque domaine a maintenant sa page dediee pour un flux plus simple.
            </p>
          </article>
        </section>
      ) : null}

      {activeView === 'events' ? (
        <section className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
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
                        <p>Slug: {item.slug || '-'}</p>
                        <p>Lieu: {item.location || '-'}</p>
                        <p>Categorie: {item.shortDescription || '-'}</p>
                        <p>Types tickets: {Array.isArray(item.ticketTypes) ? item.ticketTypes.length : 0}</p>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEventId(item.id);
                            setSuccessMessage('Evenement actif mis a jour.');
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
                            navigateToView('tickets', { eventId: item.id });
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
                            navigateToView('tickets', { eventId: item.id });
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
                          {submittingSection === `archive-${item.id}` ? 'Archivage...' : 'Archiver'}
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </article>

          <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
            <h2 className="inline-flex items-center gap-2 text-lg font-bold text-white light:text-slate-900">
              <CalendarCheck2 className="h-5 w-5 text-blue-200 light:text-blue-700" />
              {editingEventId ? 'Modifier evenement' : 'Creer evenement'}
            </h2>
            <p className="mt-1 text-xs text-slate-400 light:text-slate-500">
              Remplissez les informations cles pour une publication fiable et une meilleure qualite des fiches evenement.
            </p>

            <form className="mt-4 space-y-3" onSubmit={handleSubmitEvent}>
              <label className="block space-y-1">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Organisation</span>
                <select
                  value={eventForm.organizationId}
                  onChange={(event) => setEventForm((previous) => ({ ...previous, organizationId: event.target.value }))}
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                >
                  {organizations.map((organization) => (
                    <option key={organization.id} value={organization.id}>{organization.name}</option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Titre evenement</span>
                <input
                  value={eventForm.title}
                  onChange={(event) => setEventForm((previous) => ({ ...previous, title: event.target.value }))}
                  placeholder="Ex: Festival Afro Urbain 2026"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </label>

              <div className="grid gap-2 md:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Categorie</span>
                  <input
                    value={eventForm.category}
                    onChange={(event) => setEventForm((previous) => ({ ...previous, category: event.target.value }))}
                    placeholder="Ex: Concerts"
                    className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Slug (optionnel)</span>
                  <input
                    value={eventForm.slug}
                    onChange={(event) => setEventForm((previous) => ({ ...previous, slug: event.target.value }))}
                    placeholder="festival-afro-urbain-2026"
                    className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                  />
                </label>
              </div>

              <div className="grid gap-2 md:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Lieu</span>
                  <input
                    value={eventForm.location}
                    onChange={(event) => setEventForm((previous) => ({ ...previous, location: event.target.value }))}
                    placeholder="Stade de l Amitie, Cotonou"
                    className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Timezone</span>
                  <input
                    value={eventForm.timezone}
                    onChange={(event) => setEventForm((previous) => ({ ...previous, timezone: event.target.value }))}
                    placeholder="Africa/Porto-Novo"
                    className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                  />
                </label>
              </div>

              <div className="grid gap-2 md:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Debut</span>
                  <input
                    type="datetime-local"
                    value={eventForm.startAt}
                    onChange={(event) => setEventForm((previous) => ({ ...previous, startAt: event.target.value }))}
                    className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Fin</span>
                  <input
                    type="datetime-local"
                    value={eventForm.endAt}
                    onChange={(event) => setEventForm((previous) => ({ ...previous, endAt: event.target.value }))}
                    className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                  />
                </label>
              </div>

              <div className="grid gap-2 md:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Statut operationnel</span>
                  <select
                    value={eventForm.status}
                    onChange={(event) => setEventForm((previous) => ({ ...previous, status: event.target.value }))}
                    className="h-10 rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                  >
                    {EVENT_FORM_STATUSES.map((status) => (
                      <option key={status} value={status}>{getEventStatusLabel(status)}</option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Publication</span>
                  <select
                    value={eventForm.publicationStatus}
                    onChange={(event) => setEventForm((previous) => ({ ...previous, publicationStatus: event.target.value }))}
                    className="h-10 rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                  >
                    {EVENT_FORM_PUBLICATION_STATUSES.map((status) => (
                      <option key={status} value={status}>{getPublicationStatusLabel(status)}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid gap-2 md:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Image banniere (URL)</span>
                  <input
                    value={eventForm.bannerImageUrl}
                    onChange={(event) => setEventForm((previous) => ({ ...previous, bannerImageUrl: event.target.value }))}
                    placeholder="https://..."
                    className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Capacite (optionnel)</span>
                  <input
                    value={eventForm.capacity}
                    onChange={(event) => setEventForm((previous) => ({ ...previous, capacity: event.target.value }))}
                    inputMode="numeric"
                    placeholder="500"
                    className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Description</span>
                <textarea
                  rows={4}
                  value={eventForm.description}
                  onChange={(event) => setEventForm((previous) => ({ ...previous, description: event.target.value }))}
                  placeholder="Decrivez le programme, les points forts et les informations d acces"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 p-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={submittingSection === 'event'}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-70"
                >
                  {submittingSection === 'event'
                    ? 'Traitement...'
                    : editingEventId
                      ? 'Mettre a jour l evenement'
                      : 'Creer l evenement'}
                </button>
                {editingEventId ? (
                  <button
                    type="button"
                    onClick={handleCancelEditEvent}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.03] px-4 text-sm font-semibold text-white transition hover:bg-white/[0.1] light:border-slate-300 light:bg-slate-50 light:text-slate-700"
                  >
                    Annuler la modification
                  </button>
                ) : null}
              </div>
            </form>
          </article>
        </section>
      ) : null}

      {activeView === 'tickets' ? (
            <section className="space-y-4">
              {/* Event selector */}
              <div className="rounded-2xl border border-white/10 bg-slate-900/65 p-4 light:border-slate-200 light:bg-white">
                <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">
                  Evenement actif
                </label>
                <select
                  value={selectedEventId}
                  onChange={(e) => {
                    setSelectedEventId(e.target.value);
                    setEditingTicketTypeId('');
                    setTicketForm({ name: '', description: '', price: '', stock: '', maxPerUser: '', publicationStatus: 'PUBLISHED' });
                  }}
                  className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                >
                  <option value="">Selectionner un evenement</option>
                  {eventsCatalog.map((item) => (
                    <option key={item.id} value={item.id}>{item.title}</option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 xl:grid-cols-2">
                {/* Left column: ticket form + scanner */}
                <div className="space-y-4">
                  {/* Ticket type form */}
                  <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
                    <h2 className="inline-flex items-center gap-2 text-lg font-bold text-white light:text-slate-900">
                      <Ticket className="h-5 w-5 text-blue-200 light:text-blue-700" />
                      {editingTicketTypeId ? 'Modifier type de ticket' : 'Nouveau type de ticket'}
                    </h2>

                    <form className="mt-4 space-y-3" onSubmit={handleCreateTicketType}>
                      <div className="grid gap-2 md:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Nom *</span>
                          <input
                            value={ticketForm.name}
                            onChange={(e) => setTicketForm((p) => ({ ...p, name: e.target.value }))}
                            placeholder="Ex: VIP, Standard, Presse"
                            className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Prix (XOF) *</span>
                          <input
                            value={ticketForm.price}
                            onChange={(e) => setTicketForm((p) => ({ ...p, price: e.target.value }))}
                            placeholder="Ex: 5000 ou 0"
                            inputMode="decimal"
                            className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                          />
                        </label>
                      </div>

                      <div className="grid gap-2 md:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Stock *</span>
                          <input
                            value={ticketForm.stock}
                            onChange={(e) => setTicketForm((p) => ({ ...p, stock: e.target.value }))}
                            placeholder="Ex: 200"
                            inputMode="numeric"
                            className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Max par user</span>
                          <input
                            value={ticketForm.maxPerUser}
                            onChange={(e) => setTicketForm((p) => ({ ...p, maxPerUser: e.target.value }))}
                            placeholder="Ex: 4 (optionnel)"
                            inputMode="numeric"
                            className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                          />
                        </label>
                      </div>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Description</span>
                        <textarea
                          rows={2}
                          value={ticketForm.description}
                          onChange={(e) => setTicketForm((p) => ({ ...p, description: e.target.value }))}
                          placeholder="Description du type de ticket (optionnel)"
                          className="w-full rounded-xl border border-white/10 bg-slate-950/60 p-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 light:text-slate-500">Publication</span>
                        <select
                          value={ticketForm.publicationStatus}
                          onChange={(e) => setTicketForm((p) => ({ ...p, publicationStatus: e.target.value }))}
                          className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                        >
                          {EVENT_FORM_PUBLICATION_STATUSES.map((s) => (
                            <option key={s} value={s}>{getPublicationStatusLabel(s)}</option>
                          ))}
                        </select>
                      </label>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="submit"
                          disabled={submittingSection === 'ticket' || !selectedEventId}
                          className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                        >
                          {submittingSection === 'ticket'
                            ? 'Sauvegarde...'
                            : editingTicketTypeId
                              ? 'Mettre a jour'
                              : 'Ajouter le type'}
                        </button>
                        {editingTicketTypeId ? (
                          <button
                            type="button"
                            onClick={handleCancelEditTicketType}
                            className="inline-flex h-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.03] px-4 text-sm font-semibold text-white hover:bg-white/[0.1] light:border-slate-300 light:bg-slate-50 light:text-slate-700"
                          >
                            Annuler
                          </button>
                        ) : null}
                      </div>
                    </form>
                  </article>

                  {/* Scanner section */}
                  <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
                    <h2 className="inline-flex items-center gap-2 text-lg font-bold text-white light:text-slate-900">
                      <QrCode className="h-5 w-5 text-blue-200 light:text-blue-700" />
                      Scanner ticket
                    </h2>
                    <p className="mt-1 text-xs text-slate-400 light:text-slate-500">Scannez un QR code ou saisissez manuellement.</p>

                    <div className="mt-3 rounded-xl border border-white/10 bg-slate-950/45 p-3 light:border-slate-300 light:bg-slate-50">
                      <div className="flex flex-wrap gap-2">
                        {!cameraActive ? (
                          <button
                            type="button"
                            onClick={() => void startCameraScanner()}
                            disabled={cameraBusy}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-70"
                          >
                            <Camera className="h-4 w-4" />
                            {cameraBusy ? 'Ouverture...' : 'Scanner avec camera'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={stopCameraScanner}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-500"
                          >
                            <CameraOff className="h-4 w-4" />
                            Arreter camera
                          </button>
                        )}
                      </div>

                      {cameraError ? (
                        <p className="mt-2 text-xs text-rose-300 light:text-rose-700">{cameraError}</p>
                      ) : null}

                      <video
                        ref={cameraVideoRef}
                        autoPlay
                        muted
                        playsInline
                        className={`mt-3 w-full rounded-lg border border-white/10 bg-black object-cover light:border-slate-300 ${cameraActive ? 'aspect-video' : 'hidden'}`}
                      />

                      {lastDecodedValue ? (
                        <p className="mt-2 text-xs text-emerald-300 light:text-emerald-700">
                          QR detecte: <span className="font-semibold">{lastDecodedValue}</span>
                        </p>
                      ) : null}
                    </div>

                    <form className="mt-3 space-y-2.5" onSubmit={handleScanTicket}>
                      <input
                        value={scanForm.ticketId}
                        onChange={(e) => setScanForm((p) => ({ ...p, ticketId: e.target.value }))}
                        placeholder="Code QR ou ID ticket"
                        className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                      />
                      <input
                        value={scanForm.gate}
                        onChange={(e) => setScanForm((p) => ({ ...p, gate: e.target.value }))}
                        placeholder="Point de controle (optionnel)"
                        className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                      />
                      <button
                        type="submit"
                        disabled={submittingSection === 'scan'}
                        className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-70"
                      >
                        {submittingSection === 'scan' ? 'Scan...' : 'Valider le scan'}
                      </button>
                    </form>
                  </article>
                </div>

                {/* Right column: ticket types list + stats + logs */}
                <div className="space-y-4">
                  {/* Ticket types list */}
                  <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-bold text-white light:text-slate-900">Types de tickets</h2>
                      {loadingTicketTypes ? (
                        <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                      ) : (
                        <button
                          type="button"
                          onClick={() => selectedEventId && void loadTicketTypes(selectedEventId)}
                          className="text-xs text-slate-400 hover:text-white light:hover:text-slate-900"
                        >
                          Actualiser
                        </button>
                      )}
                    </div>

                    {!selectedEventId ? (
                      <p className="mt-3 text-sm text-slate-400 light:text-slate-500">Selectionnez un evenement.</p>
                    ) : ticketTypes.length === 0 && !loadingTicketTypes ? (
                      <p className="mt-3 text-sm text-slate-400 light:text-slate-500">Aucun type de ticket pour cet evenement.</p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {ticketTypes.map((type) => (
                          <article
                            key={type.id}
                            className={`rounded-xl border p-3 transition ${
                              editingTicketTypeId === type.id
                                ? 'border-blue-400/50 bg-blue-500/10'
                                : 'border-white/10 bg-white/[0.03] light:border-slate-200 light:bg-slate-50'
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <p className="text-sm font-semibold text-white light:text-slate-900">{type.name}</p>
                                {type.description ? (
                                  <p className="mt-0.5 text-xs text-slate-400 light:text-slate-500">{type.description}</p>
                                ) : null}
                              </div>
                              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${getPublicationChipClass(type.publicationStatus)}`}>
                                {getPublicationStatusLabel(type.publicationStatus)}
                              </span>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-slate-400 light:text-slate-500">
                              <span>Prix: {type.price} XOF</span>
                              <span>Stock: {type.stock}</span>
                              <span>Vendus: {type.sold ?? 0}</span>
                              {type.maxPerUser ? <span>Max/user: {type.maxPerUser}</span> : null}
                            </div>
                            <div className="mt-2.5 flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleStartEditTicketType(type)}
                                className="h-7 rounded-lg bg-brand-600 px-2.5 text-xs font-semibold text-white hover:bg-brand-700"
                              >
                                Modifier
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteTicketType(type.id)}
                                disabled={submittingSection === `del-tt-${type.id}`}
                                className="inline-flex h-7 items-center gap-1 rounded-lg bg-rose-600 px-2.5 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-70"
                              >
                                <Trash2 className="h-3 w-3" />
                                {submittingSection === `del-tt-${type.id}` ? '...' : 'Archiver'}
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </article>

                  {/* Scan stats */}
                  <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-lg font-bold text-white light:text-slate-900">
                        Stats scans: {selectedEvent?.title || '-'}
                      </h2>
                      <button
                        type="button"
                        onClick={() => selectedEventId && void handleFetchScans(selectedEventId)}
                        disabled={submittingSection === 'scan-list'}
                        className="h-8 rounded-xl bg-brand-700 px-3 text-xs font-semibold text-white hover:bg-brand-800 disabled:opacity-70"
                      >
                        {submittingSection === 'scan-list' ? 'Chargement...' : 'Actualiser'}
                      </button>
                    </div>

                    <div className="mt-3 grid gap-2 sm:grid-cols-3 xl:grid-cols-5">
                      <MetricCard label="Valides" value={scanSummary.valid} />
                      <MetricCard label="Deja utilises" value={scanSummary.alreadyUsed} />
                      <MetricCard label="Annules" value={scanSummary.cancelled} />
                      <MetricCard label="Expires" value={scanSummary.expired} />
                      <MetricCard label="Invalides" value={scanSummary.invalid} />
                    </div>
                  </article>

                  {/* Bookings */}
                  <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-white light:text-slate-900">
                        <Users className="h-4 w-4 text-blue-200 light:text-blue-700" />
                        Reservations
                      </h3>
                      <button
                        type="button"
                        onClick={() => void handleFetchBookings(selectedEventId)}
                        disabled={submittingSection === 'bookings'}
                        className="h-8 rounded-xl bg-brand-700 px-3 text-xs font-semibold text-white hover:bg-brand-800 disabled:opacity-70"
                      >
                        {submittingSection === 'bookings' ? 'Chargement...' : 'Charger'}
                      </button>
                    </div>

                    <div className="mt-2 max-h-52 space-y-2 overflow-y-auto">
                      {bookings.length === 0 ? (
                        <p className="text-xs text-slate-400 light:text-slate-500">Aucune reservation chargee.</p>
                      ) : (
                        bookings.map((booking) => {
                          const attendeeName =
                            `${booking.owner?.profile?.firstName || ''} ${booking.owner?.profile?.lastName || ''}`.trim() ||
                            booking.owner?.email ||
                            'Participant';

                          return (
                            <article key={booking.id} className="rounded-lg border border-white/10 bg-slate-950/35 p-2 text-xs light:border-slate-300 light:bg-white">
                              <p className="font-semibold text-white light:text-slate-900">{attendeeName}</p>
                              <p className="text-slate-400 light:text-slate-500">Type: {booking.eventTicketType?.name || '-'} Â· Statut: {booking.status}</p>
                            </article>
                          );
                        })
                      )}
                    </div>
                  </article>

                  {/* Scan logs */}
                  <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-5 light:border-slate-200 light:bg-white">
                    <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-white light:text-slate-900">
                      <QrCode className="h-4 w-4 text-blue-200 light:text-blue-700" />
                      Historique scans
                    </h3>
                    <div className="mt-2 max-h-52 space-y-2 overflow-y-auto">
                      {scanLogs.length === 0 ? (
                        <p className="text-xs text-slate-400 light:text-slate-500">Aucun scan charge.</p>
                      ) : (
                        scanLogs.map((scan) => {
                          const scannerName =
                            `${scan.scanner?.profile?.firstName || ''} ${scan.scanner?.profile?.lastName || ''}`.trim() ||
                            scan.scanner?.email ||
                            'Systeme';

                          return (
                            <article key={scan.id} className="rounded-lg border border-white/10 bg-slate-950/35 p-2 text-xs light:border-slate-300 light:bg-white">
                              <p className="font-semibold text-white light:text-slate-900">{scan.ticket?.beneficiaryName || scan.ticket?.beneficiaryEmail || 'Participant'}</p>
                              <p className="text-slate-400 light:text-slate-500">Resultat: {scan.scanResult} Â· Gate: {scan.gate || '-'} Â· {formatDate(scan.scannedAt)}</p>
                              <p className="text-slate-400 light:text-slate-500">Scanner: {scannerName}</p>
                            </article>
                          );
                        })
                      )}
                    </div>
                  </article>
                </div>
              </div>
            </section>
          ) : null}

      {activeView === 'lives' ? (
        <section className="grid gap-4">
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
                placeholder="URL du stream (optionnel)"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <button
                type="submit"
                disabled={submittingSection === 'live'}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-70"
              >
                {submittingSection === 'live' ? 'Creation...' : 'Creer le live'}
              </button>
            </form>
          </article>
        </section>
      ) : null}

      {activeView === 'contests' ? (
        <section className="grid gap-4">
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
              <div className="grid gap-2 md:grid-cols-2">
                <input
                  value={contestForm.category}
                  onChange={(event) => setContestForm((previous) => ({ ...previous, category: event.target.value }))}
                  placeholder="Categorie"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                />
                <input
                  value={contestForm.votePrice}
                  onChange={(event) => setContestForm((previous) => ({ ...previous, votePrice: event.target.value }))}
                  placeholder="Prix du vote"
                  inputMode="decimal"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </div>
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
                {submittingSection === 'contest' ? 'Creation...' : 'Creer le concours'}
              </button>
            </form>

            <h3 className="mt-5 text-sm font-semibold text-white light:text-slate-900">Ajouter candidat</h3>
            <form className="mt-2 space-y-2.5" onSubmit={handleCreateCandidate}>
              <input
                value={candidateForm.contestId}
                onChange={(event) => setCandidateForm((previous) => ({ ...previous, contestId: event.target.value }))}
                placeholder="ID du concours"
                className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <div className="grid gap-2 md:grid-cols-2">
                <input
                  value={candidateForm.name}
                  onChange={(event) => setCandidateForm((previous) => ({ ...previous, name: event.target.value }))}
                  placeholder="Nom candidat"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                />
                <input
                  value={candidateForm.slogan}
                  onChange={(event) => setCandidateForm((previous) => ({ ...previous, slogan: event.target.value }))}
                  placeholder="Slogan (optionnel)"
                  className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </div>
              <button
                type="submit"
                disabled={submittingSection === 'candidate'}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-70"
              >
                {submittingSection === 'candidate' ? 'Ajout...' : 'Ajouter candidat'}
              </button>
            </form>
          </article>
        </section>
      ) : null}
    </main>
  );
}

