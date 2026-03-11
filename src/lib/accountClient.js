import { apiRequest } from './apiClient';

export async function fetchProfessionalContext() {
  return apiRequest('/users/me/professional-context');
}

export async function submitProfessionalRequests(payload) {
  return apiRequest('/users/me/professional-requests', {
    method: 'POST',
    body: payload
  });
}

export async function createSellerStore(payload) {
  return apiRequest('/stores', {
    method: 'POST',
    body: payload
  });
}

export async function fetchAdminDashboard() {
  return apiRequest('/admin/dashboard');
}

export async function fetchAdminStoreApplications(status = 'PENDING') {
  const query = new URLSearchParams();

  if (status) {
    query.set('status', status);
  }

  const payload = await apiRequest(`/admin/store-applications?${query.toString()}`);
  return Array.isArray(payload?.data) ? payload.data : [];
}

export async function fetchAdminOrganizerApplications(status = 'PENDING') {
  const query = new URLSearchParams();

  if (status) {
    query.set('status', status);
  }

  const payload = await apiRequest(`/admin/organizer-applications?${query.toString()}`);
  return Array.isArray(payload?.data) ? payload.data : [];
}

export async function reviewAdminStoreApplication(applicationId, status, reviewNotes = '') {
  return apiRequest(`/admin/store-applications/${applicationId}/review`, {
    method: 'PATCH',
    body: {
      status,
      reviewNotes: reviewNotes.trim() || undefined
    }
  });
}

export async function reviewAdminOrganizerApplication(applicationId, status, reviewNotes = '') {
  return apiRequest(`/admin/organizer-applications/${applicationId}/review`, {
    method: 'PATCH',
    body: {
      status,
      reviewNotes: reviewNotes.trim() || undefined
    }
  });
}

export async function createOrganizerEvent(payload) {
  return apiRequest('/events', {
    method: 'POST',
    body: payload
  });
}

export async function updateOrganizerEvent(eventId, payload) {
  return apiRequest(`/events/${eventId}`, {
    method: 'PATCH',
    body: payload
  });
}

export async function deleteOrganizerEvent(eventId) {
  return apiRequest(`/events/${eventId}`, {
    method: 'DELETE'
  });
}

export async function listPublicEvents({ page = 1, limit = 20, search = '', organizationSlug = '' } = {}) {
  const query = new URLSearchParams();
  query.set('page', String(page));
  query.set('limit', String(limit));

  if (search.trim()) {
    query.set('search', search.trim());
  }

  if (organizationSlug.trim()) {
    query.set('organizationSlug', organizationSlug.trim());
  }

  const payload = await apiRequest(`/events?${query.toString()}`, { auth: false });

  return {
    data: Array.isArray(payload?.data) ? payload.data : [],
    meta: payload?.meta || { page, limit, total: 0, totalPages: 1 }
  };
}

export async function listOrganizerPublicEvents({ page = 1, limit = 20, search = '' } = {}) {
  return listPublicEvents({ page, limit, search });
}

export async function listOrganizerManagedEvents({ page = 1, limit = 100, search = '' } = {}) {
  const query = new URLSearchParams();
  query.set('page', String(page));
  query.set('limit', String(limit));

  if (search.trim()) {
    query.set('search', search.trim());
  }

  const payload = await apiRequest(`/events/me/managed?${query.toString()}`);

  return {
    data: Array.isArray(payload?.data) ? payload.data : [],
    meta: payload?.meta || { page, limit, total: 0, totalPages: 1 }
  };
}

export async function createEventTicketType(eventId, payload) {
  return apiRequest(`/events/${eventId}/ticket-types`, {
    method: 'POST',
    body: payload
  });
}

export async function fetchEventBookings(eventId, { page = 1, limit = 20 } = {}) {
  const query = new URLSearchParams();
  query.set('page', String(page));
  query.set('limit', String(limit));

  const payload = await apiRequest(`/events/${eventId}/bookings?${query.toString()}`);
  return {
    data: Array.isArray(payload?.data) ? payload.data : [],
    meta: payload?.meta || { page, limit, total: 0, totalPages: 1 }
  };
}

export async function fetchEventTicketScans(eventId, { page = 1, limit = 20 } = {}) {
  const query = new URLSearchParams();
  query.set('page', String(page));
  query.set('limit', String(limit));

  const payload = await apiRequest(`/events/${eventId}/ticket-scans?${query.toString()}`);
  return {
    data: Array.isArray(payload?.data) ? payload.data : [],
    meta: payload?.meta || { page, limit, total: 0, totalPages: 1 },
    summary: payload?.summary || {
      valid: 0,
      alreadyUsed: 0,
      cancelled: 0,
      expired: 0,
      invalid: 0
    }
  };
}

export async function updateSellerStore(storeId, payload) {
  return apiRequest(`/stores/${storeId}`, {
    method: 'PATCH',
    body: payload
  });
}

export async function fetchSellerStoreProducts(storeId) {
  const payload = await apiRequest(`/stores/${storeId}/products`);
  return Array.isArray(payload?.data) ? payload.data : [];
}

export async function updateSellerProduct(productId, payload) {
  return apiRequest(`/products/${productId}`, {
    method: 'PATCH',
    body: payload
  });
}

export async function deleteSellerProduct(productId) {
  return apiRequest(`/products/${productId}`, {
    method: 'DELETE'
  });
}

export async function publishSellerProduct(productId) {
  return apiRequest(`/products/${productId}/publish`, {
    method: 'POST'
  });
}

export async function scanEventTicket(ticketId, payload = {}) {
  return apiRequest(`/tickets/${ticketId}/scan`, {
    method: 'POST',
    body: payload
  });
}

export async function createOrganizerLive(payload) {
  return apiRequest('/lives', {
    method: 'POST',
    body: payload
  });
}

export async function updateOrganizerLive(liveId, payload) {
  return apiRequest(`/lives/${liveId}`, {
    method: 'PATCH',
    body: payload
  });
}

export async function createOrganizerContest(payload) {
  return apiRequest('/contests', {
    method: 'POST',
    body: payload
  });
}

export async function updateOrganizerContest(contestId, payload) {
  return apiRequest(`/contests/${contestId}`, {
    method: 'PATCH',
    body: payload
  });
}

export async function createContestCandidate(contestId, payload) {
  return apiRequest(`/contests/${contestId}/candidates`, {
    method: 'POST',
    body: payload
  });
}
