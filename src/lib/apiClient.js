import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  updateSessionTokens
} from './session';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status = 500, code = 'API_ERROR', details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function parseResponse(response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function refreshAccessToken() {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    return false;
  }

  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ refreshToken })
  });

  const payload = await parseResponse(response);

  if (!response.ok || !payload?.accessToken) {
    clearSession();
    return false;
  }

  updateSessionTokens(payload.accessToken, payload.refreshToken || refreshToken);
  return true;
}

function extractFilenameFromContentDisposition(headerValue = '') {
  if (!headerValue) {
    return '';
  }

  const utf8Match = headerValue.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1]).replace(/"/g, '');
    } catch {
      return utf8Match[1].replace(/"/g, '');
    }
  }

  const standardMatch = headerValue.match(/filename="?([^";]+)"?/i);
  return standardMatch?.[1] || '';
}

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    auth = true,
    retryOnUnauthorized = true
  } = options;

  const requestHeaders = {
    ...headers
  };

  if (body !== undefined) {
    requestHeaders['Content-Type'] = requestHeaders['Content-Type'] || 'application/json';
  }

  if (auth) {
    const accessToken = getAccessToken();
    if (accessToken) {
      requestHeaders.Authorization = `Bearer ${accessToken}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const payload = await parseResponse(response);

  if (response.ok) {
    return payload;
  }

  if (response.status === 401 && auth && retryOnUnauthorized) {
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      return apiRequest(path, {
        method,
        body,
        headers,
        auth,
        retryOnUnauthorized: false
      });
    }
  }

  throw new ApiError(
    payload?.message || 'Une erreur est survenue',
    response.status,
    payload?.code || 'API_ERROR',
    payload?.details
  );
}

export async function apiRequestBlob(path, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    auth = true,
    retryOnUnauthorized = true
  } = options;

  const requestHeaders = {
    ...headers
  };

  if (body !== undefined) {
    requestHeaders['Content-Type'] = requestHeaders['Content-Type'] || 'application/json';
  }

  if (auth) {
    const accessToken = getAccessToken();
    if (accessToken) {
      requestHeaders.Authorization = `Bearer ${accessToken}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  if (response.ok) {
    const blob = await response.blob();
    const filename = extractFilenameFromContentDisposition(
      response.headers.get('content-disposition') || ''
    );

    return {
      blob,
      filename,
      contentType: response.headers.get('content-type') || ''
    };
  }

  const payload = await parseResponse(response);

  if (response.status === 401 && auth && retryOnUnauthorized) {
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      return apiRequestBlob(path, {
        method,
        body,
        headers,
        auth,
        retryOnUnauthorized: false
      });
    }
  }

  throw new ApiError(
    payload?.message || 'Une erreur est survenue',
    response.status,
    payload?.code || 'API_ERROR',
    payload?.details
  );
}

export const authApi = {
  register(input) {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: input,
      auth: false
    });
  },
  login(input) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: input,
      auth: false
    });
  },
  forgotPassword(input) {
    return apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: input,
      auth: false
    });
  },
  logout(refreshToken) {
    return apiRequest('/auth/logout', {
      method: 'POST',
      body: refreshToken ? { refreshToken } : {},
      auth: true
    });
  },
  me() {
    return apiRequest('/users/me');
  }
};
