const SESSION_STORAGE_KEY = 'evenflow-session';

function canUseStorage() {
  return typeof window !== 'undefined' && Boolean(window.localStorage);
}

function parseSession(raw) {
  try {
    const parsed = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function getSession() {
  if (!canUseStorage()) {
    return null;
  }

  return parseSession(window.localStorage.getItem(SESSION_STORAGE_KEY));
}

export function getAccessToken() {
  return getSession()?.accessToken || '';
}

export function getRefreshToken() {
  return getSession()?.refreshToken || '';
}

export function getStoredUser() {
  return getSession()?.user || null;
}

export function getDisplayNameFromUser(user) {
  if (!user) {
    return 'Utilisateur';
  }

  const firstName = user.profile?.firstName || '';
  const lastName = user.profile?.lastName || '';
  const fullName = `${firstName} ${lastName}`.trim();

  if (fullName) {
    return fullName;
  }

  if (user.email) {
    return user.email.split('@')[0];
  }

  return 'Utilisateur';
}

export function getRolesFromUser(user) {
  if (!user || !Array.isArray(user.roles)) {
    return [];
  }

  return user.roles.filter((role) => typeof role === 'string');
}

export function getStoredRoles() {
  return getRolesFromUser(getStoredUser());
}

export function setSession(input) {
  if (!canUseStorage()) {
    return;
  }

  const payload = {
    accessToken: input.accessToken || '',
    refreshToken: input.refreshToken || '',
    user: input.user || null
  };

  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
}

export function updateSessionTokens(accessToken, refreshToken) {
  const current = getSession() || {};
  setSession({
    accessToken: accessToken || '',
    refreshToken: refreshToken || current.refreshToken || '',
    user: current.user || null
  });
}

export function updateSessionUser(user) {
  const current = getSession() || {};
  setSession({
    accessToken: current.accessToken || '',
    refreshToken: current.refreshToken || '',
    user: user || null
  });
}

export function clearSession() {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.removeItem(SESSION_STORAGE_KEY);
}
