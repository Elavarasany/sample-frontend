// Request updates are kept on this device and deduplicated by request and status.
export function mergeNotifications(existing, role, requests, now = Date.now()) {
  const items = [...existing];
  const keys = new Set(items.map(item => item.key));
  for (const request of requests || []) {
    const status = request.status;
    const relevant = role === 'provider'
      ? ['PENDING', 'CANCELLED'].includes(status)
      : ['ACCEPTED', 'DECLINED', 'CANCELLED'].includes(status);
    const key = role + ':' + request.id + ':' + status;
    if (!request.id || !relevant || keys.has(key)) continue;
    keys.add(key);
    items.unshift({ key, role, requestId: request.id, title: request.serviceTitle || '',
      status, receivedAt: now, read: false });
  }
  return items.slice(0, 200);
}

const notificationKey = account => `vs-notifications:${account || 'guest'}`;

export function readNotifications(account = 'guest') {
  try {
    const value = JSON.parse(localStorage.getItem(notificationKey(account)) || '[]');
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}

export function saveNotifications(items, account = 'guest') {
  try { localStorage.setItem(notificationKey(account), JSON.stringify(items)); } catch { /* Storage may be unavailable. */ }
}
