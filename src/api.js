export const BASE_URL = 'http://localhost:8000';

let authToken = null;

export function setAuthToken(token) {
  authToken = token || null;
}

export function getAuthToken() {
  return authToken;
}

function joinUrl(base, path) {
  if (!path) return base;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path.startsWith('/')) return `${base}${path}`;
  return `${base}/${path}`;
}

async function readResponseBody(res) {
  const contentType = res.headers?.get?.('content-type') || '';
  if (contentType.includes('application/json')) {
    return await res.json();
  }
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function buildErrorMessage(res, data) {
  if (typeof data === 'string' && data.trim().length > 0) {
    return data;
  }
  if (data && typeof data === 'object') {
    return (
      data.message ||
      data.error ||
      data.msg ||
      `Request failed with status ${res.status}`
    );
  }
  return `Request failed with status ${res.status}`;
}

export async function apiRequest(path, options = {}) {
  const url = joinUrl(BASE_URL, path);

  const headers = {...(options.headers || {})};
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await readResponseBody(res);
  if (!res.ok) {
    const error = new Error(buildErrorMessage(res, data));
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export async function apiGet(path) {
  return apiRequest(path, {
    method: 'GET',
  });
}

export async function apiPostJson(path, body) {
  return apiRequest(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body || {}),
  });
}

export async function apiPostForm(path, formData) {
  return apiRequest(path, {
    method: 'POST',
    // IMPORTANT: do not set Content-Type manually for FormData in React Native
    body: formData,
  });
}

export function assetToFormFile(asset, fallbackName = 'upload.jpg') {
  if (!asset?.uri) return null;
  return {
    uri: asset.uri,
    name: asset.fileName || fallbackName,
    type: asset.type || 'image/jpeg',
  };
}
