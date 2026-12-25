// Copy to src/api.js in your React (Vite) app. Set VITE_API_URL=https://your-backend.onrender.com
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';
let registering;

async function raw(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) {
    const payload = await res.json().catch(async () => {
      const text = await res.text().catch(() => '');
      return { message: text };
    });
    const message = payload.detail || payload.message || payload.error || payload.title
      || `Request failed (HTTP ${res.status})`;
    throw Object.assign(new Error(message), { status: res.status, payload });
  }
  return res.status === 204 ? null : res.json();
}

async function getToken() {
  const saved = localStorage.getItem('vs-token');
  if (saved) return saved;
  registering ||= raw('/api/devices', { method: 'POST' })
    .then((d) => {
      localStorage.setItem('vs-token', d.token);
      return d.token;
    })
    .finally(() => { registering = null; });
  return registering;
}

const profileStorageKey = phone => `vs-profile:${phone || 'guest'}`;
const readLocalProfile = phone => {
  try {
    const scoped = localStorage.getItem(profileStorageKey(phone));
    if (scoped) return JSON.parse(scoped);
    const legacy = JSON.parse(localStorage.getItem('vs-profile') || '{}');
    return legacy.phone === phone ? legacy : {};
  } catch { return {}; }
};

const saveSession = result => {
  localStorage.setItem('vs-token', result.token);
  localStorage.setItem('vs-phone', result.phoneNumber);
  return result;
};
const auth = async (path, opts) => raw(path, { ...opts, token: await getToken() });

async function requestEvents(onChange, signal) {
  const token = await getToken();
  const response = await fetch(BASE + '/api/requests/events', {
    headers: { Accept: 'text/event-stream', Authorization: `Bearer ${token}` }, signal,
  });
  if (!response.ok || !response.body) throw new Error('Live connection unavailable');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer = (buffer + decoder.decode(value, { stream: true })).replaceAll('\r\n', '\n');
      let end;
      while ((end = buffer.indexOf('\n\n')) !== -1) {
        const event = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        if (/^event: *(connected|changed)$/m.test(event)) onChange();
      }
    }
  } finally { reader.releaseLock(); }
}

export const api = {
  requestEvents,
  uploadImage: async file => {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(BASE + '/api/services/image', {
      method: 'POST', headers: { Authorization: `Bearer ${await getToken()}` }, body: form,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Image upload failed. Please try again.');
    }
    return res.json();
  },
  search: (params = {}) => raw('/api/services?' + new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))),
  myPosts: () => auth('/api/services/mine'),
  createPost: body => auth('/api/services', { method: 'POST', body }),
  updatePost: (id, body) => auth(`/api/services/${id}`, { method: 'PUT', body }),
  setAvailability: (id, available) => auth(`/api/services/${id}/availability`, { method: 'PATCH', body: { available } }),
  deletePost: id => auth(`/api/services/${id}`, { method: 'DELETE' }),
  reportPost: id => auth(`/api/services/${id}/report`, { method: 'POST' }),
  sendRequest: body => auth('/api/requests', { method: 'POST', body }),
  sentRequests: () => auth('/api/requests/sent'),
  incomingRequests: () => auth('/api/requests/incoming'),
  setStatus: (id, status) => auth(`/api/requests/${id}`, { method: 'PATCH', body: { status } }),
  refresh: async () => localStorage.setItem('vs-token', (await auth('/api/devices/refresh', { method: 'POST' })).token),

  sendAuthOtp: (phoneNumber, purpose) => raw(`/api/auth/${purpose === 'register' ? 'register' : 'forgot-password'}/send-otp`, {
    method: 'POST', body: { phoneNumber },
  }),
  verifyAuthOtp: (phoneNumber, code, purpose) => raw(`/api/auth/${purpose === 'register' ? 'register' : 'forgot-password'}/verify-otp`, {
    method: 'POST', body: { phoneNumber, code },
  }),
  getProfile: () => auth('/api/profile'),
  saveProfile: profile => auth('/api/profile', { method: 'PUT', body: {
    name: profile.name || '', village: profile.village || '', landmark: profile.landmark || '',
  } }),
  syncProfileAfterLogin: async phoneNumber => {
    const remote = await auth('/api/profile');
    const hasRemote = Boolean(remote.name || remote.village || remote.landmark);
    let profile = remote;
    if (!hasRemote) {
      const local = readLocalProfile(phoneNumber);
      if (local.phone === phoneNumber && (local.name || local.village || local.landmark)) {
        profile = await auth('/api/profile', { method: 'PUT', body: {
          name: local.name || '', village: local.village || '', landmark: local.landmark || '',
        } });
      }
    }
    localStorage.setItem(profileStorageKey(phoneNumber), JSON.stringify({
      name: profile.name || '', phone: phoneNumber, village: profile.village || '', landmark: profile.landmark || '',
    }));
    const legacy = readLocalProfile(phoneNumber);
    if (legacy.phone === phoneNumber) localStorage.removeItem('vs-profile');
  },
  registerWithPassword: async (phoneNumber, password) => {
    let local = readLocalProfile(phoneNumber);
    if (!local.name && !local.village && !local.landmark) {
      try {
        const guest = JSON.parse(localStorage.getItem(profileStorageKey('guest')) || '{}');
        if (!guest.phone || guest.phone === phoneNumber) local = guest;
      } catch {}
    }
    if (local.phone && local.phone !== phoneNumber) local = {};
    const result = saveSession(await raw('/api/auth/register/complete', {
      method: 'POST', body: { phoneNumber, password, name: local.name || '', village: local.village || '', landmark: local.landmark || '' },
      token: await getToken(),
    }));
    await api.syncProfileAfterLogin(result.phoneNumber);
    return result;
  },
  loginWithPassword: async (phoneNumber, password) => {
    const result = saveSession(await raw('/api/auth/login', {
      method: 'POST', body: { phoneNumber, password },
    }));
    await api.syncProfileAfterLogin(result.phoneNumber);
    return result;
  },
  resetPassword: (phoneNumber, password) => raw('/api/auth/forgot-password/reset', {
    method: 'POST', body: { phoneNumber, password },
  }),
};

export const getPosition = () => new Promise(resolve => {
  if (!navigator.geolocation) { resolve({}); return; }
  navigator.geolocation.getCurrentPosition(
    p => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
    () => resolve({}),
    { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 },
  );
});
