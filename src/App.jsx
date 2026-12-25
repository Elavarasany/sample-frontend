import { useCallback, useEffect, useRef, useState } from 'react';
import { api, getPosition } from './api.js';
import { translator } from './i18n.js';
import { mergeNotifications, readNotifications, saveNotifications } from './notifications.js';
import Welcome from './Welcome.jsx';
import PhoneOtpTest from './PhoneOtpTest.jsx';

const CATEGORIES = ['Coolie / Labour', 'Tractor Rental', 'Goods Vehicle', 'Spray Machine', 'Harvester', 'JCB', 'Mason', 'Electrician', 'Plumber', 'Carpenter', 'Mechanic', 'Bike Taxi'];
const ART = ['coolie', 'tractor', 'goods', 'spray', 'harvester', 'jcb', 'mason', 'electrician', 'plumber', 'carpenter', 'mechanic', 'bike'];
const VILLAGES = ['Vedanthavadi', 'Anandhal', 'Avalurpet', 'Mangalam'];
const DEFAULT_UNITS = {
  'Coolie / Labour': 'day', 'Tractor Rental': 'acre', 'Goods Vehicle': 'trip',
  'Spray Machine': 'acre', Harvester: 'acre', JCB: 'hr', Mason: 'day',
  Electrician: 'visit', Plumber: 'visit', Carpenter: 'day', Mechanic: 'visit', 'Bike Taxi': 'km',
};
const NAV = [['home', 'Home'], ['search', 'Search'], ['requests', 'Requests'], ['provide', 'Provide'], ['settings', 'Settings']];
const ICONS = {
  home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-7h6v7"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></>,
  requests: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>,
  provide: <><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></>,
  settings: <><path d="M12 8.25a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z"/><path d="M19.4 13.5a7.7 7.7 0 0 0 0-3l1.55-1.2-1.5-2.6-1.85.7a7.8 7.8 0 0 0-2.6-1.5L14.7 4h-3.4l-.3 1.9a7.8 7.8 0 0 0-2.6 1.5l-1.85-.7-1.5 2.6L6.6 10.5a7.7 7.7 0 0 0 0 3l-1.55 1.2 1.5 2.6 1.85-.7a7.8 7.8 0 0 0 2.6 1.5l.3 1.9h3.4l.3-1.9a7.8 7.8 0 0 0 2.6-1.5l1.85.7 1.5-2.6-1.55-1.2Z"/></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 10h18c0-2-3-3-3-10Z"/><path d="M10 21h4"/></>,
  filters: <><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.5" fill="currentColor"/><circle cx="15" cy="17" r="2.5" fill="currentColor"/></>,
  sort: <><path d="M7 4v16m-3-3 3 3 3-3M13 6h8M13 11h6M13 16h4"/></>,
};
function NavIcon({ name }) {
  if (name === 'settings') return <span className="nav-settings-symbol" aria-hidden="true">settings</span>;
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{ICONS[name]}</svg>;
}
function LocationPin() {
  return <svg className="location-pin" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>;
}
const art = category => '/art/' + (ART[CATEGORIES.indexOf(category)] || 'tractor') + '.png';
function ServiceImage({ post, className = '' }) {
  const [failed, setFailed] = useState(null);
  const uploaded = post.imageUrl && failed !== post.imageUrl;
  return <img className={`${className} ${uploaded ? 'uploaded-image' : ''}`} src={uploaded ? post.imageUrl : art(post.category)}
    alt="" onError={() => { if (uploaded) setFailed(post.imageUrl); }} />;
}
function Toggle({ checked, onChange, children, disabled = false }) {
  return <label className="small-toggle"><input type="checkbox" role="switch" checked={checked} disabled={disabled}
    onChange={e => onChange(e.target.checked)} /><span>{children}</span></label>;
}
function ServiceLocationMap({ position, t, approximate = false }) {
  if (!position || !Number.isFinite(Number(position.lat)) || !Number.isFinite(Number(position.lng))) return null;
  const lat = Number(position.lat), lng = Number(position.lng);
  const delta = approximate ? 0.004 : 0.0015;
  const bbox = [lng - delta, lat - delta, lng + delta, lat + delta].join('%2C');
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`;
  const pageUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`;
  return <div className="service-location-map">
    <iframe title={t(approximate ? 'Approximate service location' : 'Your service location')} src={mapUrl}
      loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    <a href={pageUrl} target="_blank" rel="noreferrer">{t('Open map')}</a>
  </div>;
}
function DistanceBadge({ km, t }) {
  if (km == null || !Number.isFinite(km) || km < 0) return null;
  const distance = km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
  return <span className="distance-badge"><LocationPin />{distance} {t('away from you')}</span>;
}
function LocationControl({ t, location, setLocation, radiusKm, setRadiusKm, toast }) {
  const [loading, setLoading] = useState(false);
  const locate = async () => {
    setLoading(true);
    const position = await getPosition();
    setLoading(false);
    if (position.lat == null) { toast('Location not available'); return; }
    setLocation(position);
  };
  return <div className="location-section"><div className="location-controls">
    <button type="button" className="light location-change" disabled={loading} onClick={location ? () => setLocation(null) : locate}>
      <LocationPin />{t(loading ? 'Getting location…' : location ? 'Turn off nearby search' : 'Use my location')}</button>
    {location && setRadiusKm && <label>{t('Search radius')}<select value={radiusKm} onChange={e => setRadiusKm(Number(e.target.value))}>
      {[5, 10, 25, 50].map(km => <option key={km} value={km}>{km} km</option>)}
    </select></label>}
  </div>{location && <small>{t('Showing GPS-enabled services by straight-line distance.')}</small>}</div>;
}
const price = p => '₹' + p.price + ' / ' + p.unit;
const call = phone => 'tel:' + String(phone || '').replace(/[^\d+]/g, '');
const movedEnough = (a, b) => {
  const rad = x => x * Math.PI / 180;
  const d = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(Math.min(1, d))) >= 100;
};

const exampleText = (t, example) => t('Example') + ': ' + t(example);
const digitsOnly = e => { e.currentTarget.value = e.currentTarget.value.replace(/\D/g, '').slice(0, 10); };
const emptyProfile = { name: '', phone: '', village: '', landmark: '' };
const profileStorageKey = phone => 'vs-profile:' + (phone || 'guest');
const preferenceKey = (name, phone) => 'vs-' + name + ':' + (phone || 'guest');
const readPreference = (name, phone, fallback) => localStorage.getItem(preferenceKey(name, phone))
  || (phone === 'guest' ? localStorage.getItem('vs-' + name) : null) || fallback;
const readProfile = (phone = localStorage.getItem('vs-phone') || '') => {
  try {
    const scoped = localStorage.getItem(profileStorageKey(phone));
    const legacy = JSON.parse(localStorage.getItem('vs-profile') || '{}');
    const saved = scoped ? JSON.parse(scoped) : legacy.phone === phone ? legacy : {};
    return { ...emptyProfile, ...saved, phone: phone || saved.phone || '' };
  } catch { return { ...emptyProfile, phone }; }
};
const localDateTime = date => {
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
const displayWhen = (value, t) => {
  if (value === 'Now') return t('Now');
  if (value?.startsWith('Scheduled: ')) {
    const date = new Date(value.slice(11));
    if (!Number.isNaN(date.getTime())) return date.toLocaleString(document.documentElement.lang || 'en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  }
  return value;
};

function useNotifications(enabled, onNew, accountPhone) {
  const [items, setItems] = useState(() => readNotifications(accountPhone));
  const current = useRef(items);
  useEffect(() => {
    const scoped = readNotifications(accountPhone);
    current.current = scoped;
    setItems(scoped);
  }, [accountPhone]);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let pending = false;
    let queued = false;
    let reconnectTimer;
    const controller = new AbortController();
    const poll = async () => {
      if (!active) return;
      if (pending) { queued = true; return; }
      pending = true;
      const results = await Promise.allSettled([api.sentRequests(), api.incomingRequests()]);
      pending = false;
      if (!active) return;
      const previous = current.current;
      let next = previous;
      if (results[0].status === 'fulfilled') next = mergeNotifications(next, 'customer', results[0].value);
      if (results[1].status === 'fulfilled') next = mergeNotifications(next, 'provider', results[1].value);
      const known = new Set(previous.map(item => item.key));
      const fresh = next.find(item => !known.has(item.key));
      current.current = next;
      saveNotifications(next, accountPhone);
      setItems(next);
      if (fresh) onNew({ PENDING: 'New service request', ACCEPTED: 'Request confirmed',
        DECLINED: 'Request declined', CANCELLED: 'Request cancelled' }[fresh.status]);
      if (queued) { queued = false; poll(); }
    };
    const connect = async () => {
      try { await api.requestEvents(poll, controller.signal); }
      catch { /* Retry while the app remains open. */ }
      if (active) reconnectTimer = setTimeout(connect, 3000);
    };
    poll();
    connect();
    const timer = setInterval(poll, 30000);
    window.addEventListener('focus', poll);
    return () => {
      active = false;
      controller.abort();
      clearTimeout(reconnectTimer);
      clearInterval(timer);
      window.removeEventListener('focus', poll);
    };
  }, [enabled, onNew, accountPhone]);
  const markRead = () => {
    const next = current.current.map(item => ({ ...item, read: true }));
    current.current = next;
    saveNotifications(next, accountPhone);
    setItems(next);
  };
  return [items, markRead];
}

function useData(loader, dependencies) {
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setData(null);
    setError('');
    loader().then(result => { if (active) setData(result); })
      .catch(err => { if (active) { setError(err.message); setData([]); } });
    return () => { active = false; };
  }, [...dependencies, revision]);
  return [data, error, () => setRevision(n => n + 1)];
}

function DataState({ data, error, retry, t }) {
  if (error) return <div className="notice" role="alert"><p>{t('Could not load services')} · {error}</p><button className="light" onClick={retry}>{t('Retry')}</button></div>;
  if (data === null) return <p role="status">{t('Loading…')}</p>;
  if (!data.length) return <p className="notice">{t('Nothing here yet.')}</p>;
  return null;
}

function ScreenTitle({ title, back, t, subtitle }) {
  return <div className="screen-title"><button className="back light" onClick={back} aria-label={t('Back')}>←</button><div><h1>{t(title)}</h1>{subtitle && <p>{t(subtitle)}</p>}</div></div>;
}

export default function App() {
  const [accountPhone, setAccountPhone] = useState(() => localStorage.getItem('vs-phone') || 'guest');
  const [profile, setProfile] = useState(() => readProfile());
  const [lang, setLang] = useState(() => readPreference('lang', accountPhone, 'en'));
  const [village, setVillage] = useState(() => readPreference('village', accountPhone, VILLAGES[0]));
  const [location, setLocation] = useState(null);
  const [radiusKm, setRadiusKm] = useState(10);
  const [screen, setScreen] = useState({ name: 'welcome' });
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showClearProfileConfirm, setShowClearProfileConfirm] = useState(false);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [message, setMessage] = useState('');
  const notify = useCallback(text => setMessage(text), []);
  const [notifications, markNotificationsRead] = useNotifications(!['welcome', 'village'].includes(screen.name), notify, accountPhone);
  useEffect(() => {
    const nextLang = readPreference('lang', accountPhone, 'en');
    const nextVillage = readPreference('village', accountPhone, VILLAGES[0]);
    setLang(nextLang);
    setVillage(nextVillage);
    document.documentElement.lang = nextLang;
  }, [accountPhone]);
  const t = translator(lang);
  useEffect(() => {
    const savedToken = localStorage.getItem('vs-token');
    const savedPhone = localStorage.getItem('vs-phone');
    if (!savedToken || !savedPhone) return;
    let active = true;
    api.getProfile().then(remote => {
      if (!active) return;
      if (remote.phone !== savedPhone) throw Object.assign(new Error('Saved account does not match'), { status: 401 });
      setAccountPhone(savedPhone);
      setProfile({ ...emptyProfile, ...remote, phone: savedPhone });
      setScreen({ name: 'home' });
      history.replaceState({ villageSeva: { name: 'home' } }, '');
      window.scrollTo(0, 0);
    }).catch(error => {
      if (!active) return;
      if (error.status === 401 || error.status === 403) {
        localStorage.removeItem('vs-token');
        localStorage.removeItem('vs-phone');
        setAccountPhone('guest');
        setProfile({ ...emptyProfile });
        setScreen({ name: 'welcome' });
        history.replaceState({ villageSeva: { name: 'welcome' } }, '');
      } else {
        setMessage('Could not verify your saved login. Check your connection and reopen the app.');
      }
    });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    history.replaceState({ villageSeva: { name: 'welcome' } }, '');
    const pop = e => { setScreen(e.state?.villageSeva || { name: 'home' }); window.scrollTo(0, 0); };
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);
  const go = (name, extra = {}) => {
    const protectedScreens = ['provide', 'requests', 'request'];
    if (protectedScreens.includes(name) && !localStorage.getItem('vs-phone')) {
      const next = { name, ...extra };
      history.pushState({ villageSeva: { name: 'login', returnTo: next } }, '');
      setScreen({ name: 'login', returnTo: next });
      window.scrollTo(0, 0);
      return;
    }
    const next = { name, ...extra };
    history.pushState({ villageSeva: next }, '');
    setScreen(next);
    window.scrollTo(0, 0);
  };
  const back = () => { if (history.state?.villageSeva?.name !== 'welcome') history.back(); else go('home'); };
  const toast = useCallback(text => { setMessage(text); }, []);
  const nearbyEnabled = location !== null;
  useEffect(() => {
    if (!nearbyEnabled || !navigator.geolocation) return;
    const watch = navigator.geolocation.watchPosition(
      p => {
        const next = { lat: p.coords.latitude, lng: p.coords.longitude };
        setLocation(current => current && movedEnough(current, next) ? next : current);
      },
      error => { if (error.code === 1) { setLocation(null); toast('Location not available'); } },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 },
    );
    return () => navigator.geolocation.clearWatch(watch);
  }, [nearbyEnabled, toast]);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 3500);
    return () => clearTimeout(timer);
  }, [message]);
  const language = value => { localStorage.setItem(preferenceKey('lang', accountPhone), value); setLang(value); document.documentElement.lang = value; };
  const chooseVillage = value => { localStorage.setItem(preferenceKey('village', accountPhone), value); setVillage(value); };
  const saveProfile = value => {
    try {
      const phone = localStorage.getItem('vs-phone') || 'guest';
      if (value) localStorage.setItem(profileStorageKey(phone), JSON.stringify({ ...value, phone }));
      else localStorage.removeItem(profileStorageKey(phone));
      if (localStorage.getItem('vs-token') && phone !== 'guest') {
        api.saveProfile(value || { ...emptyProfile }).catch(() => toast('Profile saved on this device; server sync failed'));
      }
      setProfile(value || { ...emptyProfile });
      toast(value ? 'Profile saved' : 'Profile cleared');
      return true;
    } catch { toast('Could not save profile on this device'); return false; }
  };
  const shared = { t, go, back, toast, village, location, setLocation, radiusKm, setRadiusKm, profile };
  const nav = ['home', 'search', 'requests', 'provide', 'settings', 'notifications'].includes(screen.name);
  const unread = notifications.filter(item => !item.read).length;
  return <main className={screen.name === 'welcome' ? 'welcome-shell' : nav ? 'with-nav' : ''}>
    {screen.name === 'welcome' && <Welcome {...{ t, lang }} language={language} skip={() => go('home')} onLogin={() => { const phone = localStorage.getItem('vs-phone') || ''; const next = readProfile(phone); setAccountPhone(phone || 'guest'); setProfile(next); go('home'); }} />}
    {screen.name === 'login' && <PhoneOtpTest t={t} onBack={back} onLogin={() => {
      const phone = localStorage.getItem('vs-phone') || '';
      const nextProfile = readProfile(phone);
      setAccountPhone(phone || 'guest');
      setProfile(nextProfile);
      const target = screen.returnTo || { name: 'home' };
      go(target.name, target);
    }} />}
    {screen.name === 'village' && <VillageScreen {...shared} back={back} choose={value => { chooseVillage(value); go('home'); }} />}
    {nav && <header><div className="brand"><img className="brand-mark" src="/village-seva-logo.png" alt="" /><b>Village Seva</b></div><div className="header-actions">
      <button className="light header-action" onClick={() => go('village')}><LocationPin /> <span>{village}</span> ▾</button>
      <button className="light bell-action" aria-label={t('Notifications') + (unread ? ' · ' + unread : '')} onClick={() => { markNotificationsRead(); go('notifications'); }}><NavIcon name="bell" />{unread > 0 && <span className="bell-badge">{unread > 99 ? '99+' : unread}</span>}</button>
    </div></header>}
    {screen.name === 'home' && <Home {...shared} />}
    {screen.name === 'search' && <Search key={JSON.stringify(screen)} {...shared} initial={screen.category || ''} query={screen.query || ''} />}
    {screen.name === 'details' && <Details {...shared} post={screen.post} />}
    {screen.name === 'request' && <RequestForm {...shared} post={screen.post} pickup={screen.pickup} drop={screen.drop} />}
    {screen.name === 'confirm' && <section className="confirmation"><span className="success-mark">✓</span><h1>{t('Request Sent!')}</h1>{screen.id && <small>#{screen.id.slice(0, 8)}</small>}<p>{screen.title}</p><p>{displayWhen(screen.when, t)} · {village}</p><button onClick={() => go('requests')}>{t('View My Requests')}</button><button className="light" onClick={() => go('home')}>{t('Back to Home')}</button></section>}
    {screen.name === 'requests' && <RequestList {...shared} />}
    {screen.name === 'notifications' && <Notifications t={t} items={notifications} go={go} />}
    {screen.name === 'provide' && <div className="provide-screen"><Provide key={screen.tab || 'default'} {...shared} initialTab={screen.tab} /></div>}
    {screen.name === 'taxi' && <Taxi {...shared} />}
    {screen.name === 'settings' && <section className="settings-screen">
      <header className="settings-ref-header"><h1>{t('Settings')}</h1><span className="settings-mode-pill"><span className="settings-ref-symbol">person</span>{t('Customer')}</span></header>
      <div className="settings-ref-main">
        <section className="settings-ref-section"><h2>{t('My profile')}</h2><ProfileSettings t={t} profile={profile} village={village} save={saveProfile} forceOpen={profileEditorOpen} onClose={() => setProfileEditorOpen(false)} /></section>
        <section className="settings-ref-section"><h2>{t('Service mode')}</h2><article className="settings-ref-provider"><div className="settings-ref-provider-intro"><span className="settings-ref-provider-icon"><NavIcon name="provide" /></span><div><h3>{t('Switch to Provider Mode')}</h3><p>{t('Offer services and respond to local requests in your village.')}</p></div></div><button className="settings-ref-provider-action" onClick={() => go('provide')}><NavIcon name="provide" />{t('Switch to Provider Mode')}</button></article></section>
        <section className="settings-ref-section"><h2>{t('Location & preferences')}</h2><div className="settings-ref-list">
          <button onClick={() => go('village')}><LocationPin /><span><b>{t('Change Village')}</b><small>{village}</small></span><i>›</i></button>
          <button onClick={() => setProfileEditorOpen(true)}><span className="settings-ref-symbol">signpost</span><span><b>{t('Landmark')}</b><small>{profile.landmark || t('Not set')}</small></span><i>›</i></button>
          <div className="settings-ref-language-row"><span className="settings-ref-symbol">language</span><span className="settings-ref-language-copy"><b>{t('Language')}</b><small>{lang === 'ta' ? 'தமிழ் (Tamil)' : 'English'}</small></span><div className="settings-ref-language-toggle" role="group" aria-label={t('Language')}><button type="button" className={lang === 'en' ? 'active' : ''} aria-pressed={lang === 'en'} onClick={() => language('en')}>EN</button><button type="button" className={lang === 'ta' ? 'active' : ''} aria-pressed={lang === 'ta'} onClick={() => language('ta')}>தமிழ்</button></div></div>
        </div></section>
        <section className="settings-ref-section"><h2>{t('Account')}</h2><div className="settings-ref-list settings-ref-account">
          <button onClick={() => setShowClearProfileConfirm(true)}><span className="settings-ref-symbol">delete_outline</span><span><b>{t('Clear profile')}</b><small>{t('Remove saved name and landmark from this device')}</small></span></button>
          {localStorage.getItem('vs-phone') ? <button className="settings-ref-logout" onClick={() => setShowLogoutConfirm(true)}><span className="settings-ref-symbol">logout</span><span><b>{t('Log out')}</b></span><i>›</i></button> : <button onClick={() => go('login')}><span className="settings-ref-symbol">login</span><span><b>{t('Login / Switch account')}</b></span><i>›</i></button>}
        </div></section>
      </div>
      {showLanguagePicker && <div className="settings-ref-sheet-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowLanguagePicker(false); }}><section className="settings-ref-sheet" role="dialog" aria-modal="true" aria-labelledby="settings-language-title"><div><h3 id="settings-language-title">{t('Choose language')}</h3><button onClick={() => setShowLanguagePicker(false)} aria-label={t('Close')}>×</button></div><button className={lang === 'en' ? 'active' : ''} onClick={() => { language('en'); setShowLanguagePicker(false); }}>{t('English')}<span>{lang === 'en' ? '✓' : ''}</span></button><button className={lang === 'ta' ? 'active' : ''} onClick={() => { language('ta'); setShowLanguagePicker(false); }}>தமிழ் (Tamil)<span>{lang === 'ta' ? '✓' : ''}</span></button></section></div>}
    </section>}
    {showClearProfileConfirm && <div className="logout-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowClearProfileConfirm(false); }}>
      <section className="logout-modal" role="dialog" aria-modal="true" aria-labelledby="clear-profile-title">
        <h2 id="clear-profile-title">{t('Clear profile?')}</h2>
        <p>{t('This clears your saved name, village and landmark details on this device. Your login and service history will remain.')}</p>
        <div className="logout-modal-actions">
          <button className="light" onClick={() => setShowClearProfileConfirm(false)}>{t('Cancel')}</button>
          <button className="danger-confirm" onClick={() => { if (saveProfile(null)) setShowClearProfileConfirm(false); }}>{t('Yes, clear profile')}</button>
        </div>
      </section>
    </div>}
    {showLogoutConfirm && <div className="logout-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowLogoutConfirm(false); }}>
      <section className="logout-modal" role="dialog" aria-modal="true" aria-labelledby="logout-title">
        <h2 id="logout-title">{t('Log out?')}</h2>
        <p>{t('Are you sure you want to log out of Village Seva?')}</p>
        <div className="logout-modal-actions">
          <button className="light" onClick={() => setShowLogoutConfirm(false)}>{t('Cancel')}</button>
          <button onClick={() => {
            localStorage.removeItem('vs-token');
            localStorage.removeItem('vs-phone');
            setAccountPhone('guest');
            setProfile({ ...emptyProfile });
            setShowLogoutConfirm(false);
            go('home');
          }}>{t('Yes, log out')}</button>
        </div>
      </section>
    </div>}
    {nav && <nav aria-label="Main navigation">{NAV.map(([id, label]) => <button key={id} className={screen.name === id ? 'on' : ''} aria-current={screen.name === id ? 'page' : undefined} onClick={() => go(id)}><NavIcon name={id} />{t(label)}</button>)}</nav>}
    {message && <div className="toast" role="status">{t(message)}</div>}
  </main>;
}

function VillageScreen({ t, back, village, choose }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(village);
  const options = [...new Set([...VILLAGES, village, ...(query.trim() ? [query.trim()] : [])])].filter(v => v.toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="stack"><ScreenTitle title="Choose your village" subtitle="No GPS permission required" back={back} t={t} />
    <label>{t('Search village or panchayat')}<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={exampleText(t, 'Vedanthavadi')} /></label>
    <h2>{t('Nearby villages')}</h2>
    {options.map(v => <button key={v} className={'village-option ' + (selected === v ? 'selected' : 'light')} aria-pressed={selected === v} onClick={() => setSelected(v)}><span className="location-label"><LocationPin /> {v}</span><span aria-hidden="true">{selected === v ? '✓' : ''}</span></button>)}
    <button onClick={() => choose(selected)}>{t('Confirm')} {selected}</button>
  </section>;
}

function Home({ t, go, village, location, setLocation, radiusKm, setRadiusKm, toast }) {
  const [query, setQuery] = useState('');
  const [showCategories, setShowCategories] = useState(false);
  useEffect(() => {
    if (!showCategories) return;
    const closeOnEscape = event => { if (event.key === 'Escape') setShowCategories(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [showCategories]);
  const [data, error, retry] = useData(() => api.search(location ? { ...location, radiusKm } : {}), [location, radiusKm]);
  const sorted = [...(data || [])].filter(p => !location || p.distanceKm != null);
  if (!location) sorted.sort((a, b) => Number(b.village === village) - Number(a.village === village));

  return <section className="stack home-screen">
    <div className="home-intro">
      <div className="home-heading">
        <h1>{t('Find local services near you')}</h1>
      </div>
      <form className="search-bar home-search" role="search" onSubmit={e => { e.preventDefault(); go('search', { query: query.trim() }); }}>
        <span className="home-search-icon"><NavIcon name="search" /></span>
        <input aria-label={t('What work do you need?')} placeholder={t('e.g. Tractor rental')} value={query} onChange={e => setQuery(e.target.value)} />
        <button>{t('Search')}</button>
      </form>
      <div className="home-quick-actions">
        <button className="light" onClick={() => go('search')}>{t('Explore Services')} <span aria-hidden="true">→</span></button>
        <div className="home-location-action"><LocationControl {...{ t, location, setLocation, radiusKm, setRadiusKm, toast }} /></div>
      </div>
    </div>

    <section className="home-categories" aria-labelledby="home-categories-title">
      <div className="home-section-heading">
        <div><h2 id="home-categories-title">{t('Service categories')}</h2><small>{CATEGORIES.length} {t('services')}</small></div>
        <button className="link" onClick={() => setShowCategories(true)}>{t('See all')} <span aria-hidden="true">→</span></button>
      </div>
      <div className="home-category-panel">
        <div className="grid">
          {CATEGORIES.slice(0, 6).map(c => <button key={c} className="tile" aria-label={t(c)} onClick={() => c === 'Bike Taxi' ? go('taxi') : go('search', { category: c })}>
            <span className="home-category-image"><img src={art(c)} alt="" loading="lazy" /></span>
            <span>{t(c)}</span>
          </button>)}
        </div>
      </div>
    </section>

    {showCategories && <div className="category-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowCategories(false); }}>
      <section className="category-modal" role="dialog" aria-modal="true" aria-labelledby="all-categories-title">
        <div className="category-modal-heading">
          <div><h2 id="all-categories-title">{t('All service categories')}</h2><small>{CATEGORIES.length} {t('services')}</small></div>
          <button type="button" className="light category-modal-close" aria-label={t('Close')} onClick={() => setShowCategories(false)}>×</button>
        </div>
        <div className="grid category-modal-grid">
          {CATEGORIES.map(c => <button key={c} className="tile" aria-label={t(c)} onClick={() => { setShowCategories(false); c === 'Bike Taxi' ? go('taxi') : go('search', { category: c }); }}>
            <span className="home-category-image"><img src={art(c)} alt="" loading="lazy" /></span>
            <span>{t(c)}</span>
          </button>)}
        </div>
      </section>
    </div>}

    <section className="home-nearby">
      <div className="home-section-heading">
        <div><h2>{t('Popular Near You')}</h2><small>{village}</small></div>
        <button className="link" onClick={() => go('search')}>{t('See all')} <span aria-hidden="true">→</span></button>
      </div>
      <DataState data={data} error={error} retry={retry} t={t} />
      {sorted.slice(0, 3).map(p => <ServiceCard key={p.id} post={p} t={t} go={go} />)}
      {sorted.length > 3 && <><h2>{t('Recently Added')}</h2>{sorted.slice(3, 6).map(p => <ServiceCard key={p.id} post={p} t={t} go={go} />)}</>}
    </section>
  </section>;
}

function ServiceCard({ post: p, t, go, pickup, drop }) {
  return <article className="service-card">
    <button className="service-summary" onClick={() => go('details', { post: p, pickup, drop })}>
      <ServiceImage post={p} /><span><span className="pill">{t(p.available ? 'Available' : 'Not available')}</span><strong>{p.title}</strong><span>{p.providerName} · {p.village}</span><DistanceBadge km={p.distanceKm} t={t} /><b>{price(p)}</b></span>
    </button>
    <div className="row"><a className="btn light" href={call(p.phone)}>{t('Call')}</a><button className="light" onClick={() => go('details', { post: p, pickup, drop })}>{t('Details')}</button><button disabled={!p.available} onClick={() => go('request', { post: p, pickup, drop })}>{t('Request')}</button></div>
  </article>;
}

function Search({ t, go, village, initial, query, location, setLocation, radiusKm, setRadiusKm, toast }) {
  const [q, setQ] = useState(query);
  const [category, setCategory] = useState(initial);
  const emptyFilters = { village: '', minPrice: '', maxPrice: '', availableOnly: true };
  const [draft, setDraft] = useState(emptyFilters);
  const [filters, setFilters] = useState(emptyFilters);
  const [sort, setSort] = useState('recommended');
  const [open, setOpen] = useState(null);
  const [draftCategory, setDraftCategory] = useState(category);
  const panel = useRef(null);
  const triggers = useRef({});
  useEffect(() => {
    if (!open) return;
    const outside = e => { if (!panel.current?.contains(e.target)) setOpen(null); };
    const escape = e => { if (e.key === 'Escape') { setOpen(null); triggers.current[open]?.focus(); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open]);
  const togglePanel = name => {
    if (name === 'filters' && open !== name) { setDraft({ ...filters }); setDraftCategory(category); }
    setOpen(open === name ? null : name);
  };
  const apply = e => {
    e.preventDefault(); setFilters({ ...draft }); setCategory(draftCategory);
    setOpen(null); triggers.current.filters?.focus();
  };
  const chooseSort = value => { setSort(value); setOpen(null); triggers.current.sort?.focus(); };
  const [data, error, retry] = useData(() => api.search({ category, ...filters, sort, ...(location ? { ...location, radiusKm } : {}) }), [category, filters, sort, location, radiusKm]);
  const changeFilter = (name, value) => setDraft(old => ({ ...old, [name]: value }));
  const term = q.trim().toLocaleLowerCase();
  const results = [...(data || [])].filter(p => (!location || p.distanceKm != null) &&
    (!term || [p.title, p.providerName, p.village, p.category, t(p.category)].some(v => v?.toLocaleLowerCase().includes(term))));
  if (sort === 'recommended' && !location) results.sort((a, b) => Number(b.village === village) - Number(a.village === village));
  return <section className="stack search-screen"><h1>{t('Search Services')}</h1>
    <div className="search-location-row">
      <button className="light location-change" onClick={() => go('village')}><LocationPin /> <span>{village} · {t('Change')}</span></button>
      <LocationControl {...{ t, location, setLocation, radiusKm, setRadiusKm, toast }} />
    </div>
    <div className="search-tools" ref={panel}>
      <label>{t('Search Services')}<input type="search" placeholder={exampleText(t, 'Tractor')} value={q} onChange={e => setQ(e.target.value)} /></label>
      {['filters', 'sort'].map(name => <button key={name} ref={el => { triggers.current[name] = el; }} type="button" className="light filter-trigger"
        aria-label={t(name === 'filters' ? 'Filters' : 'Sort by')} aria-expanded={open === name} aria-controls={'search-' + name}
        onClick={() => togglePanel(name)}><NavIcon name={name} /></button>)}
      {open === 'filters' && <div id="search-filters" className="search-options" role="dialog" aria-label={t('Filters')}>
      <form onSubmit={apply}>
        <h2>{t('Filters')}</h2>
        <label>{t('Service type')}<select value={draftCategory} onChange={e => setDraftCategory(e.target.value)}><option value="">{t('All categories')}</option>{CATEGORIES.map(c => <option key={c} value={c}>{t(c)}</option>)}</select></label>
        <label>{t('Village')}<input value={draft.village} onChange={e => changeFilter('village', e.target.value)} placeholder={exampleText(t, village)} /></label>
        <div className="row"><label>{t('Min price (₹)')}<input type="number" min="0" step="0.01" value={draft.minPrice} onChange={e => changeFilter('minPrice', e.target.value)} /></label>
          <label>{t('Max price (₹)')}<input type="number" min={draft.minPrice || '0'} step="0.01" value={draft.maxPrice} onChange={e => changeFilter('maxPrice', e.target.value)} /></label></div>
        <Toggle checked={draft.availableOnly} onChange={v => changeFilter('availableOnly', v)}>{t('Available only')}</Toggle>
        <div className="row"><button>{t('Apply filters')}</button><button type="button" className="light" onClick={() => { setDraft({ ...emptyFilters }); setDraftCategory(''); }}>{t('Reset')}</button></div>
      </form></div>}
      {open === 'sort' && <div id="search-sort" className="search-options sort-options" role="dialog" aria-label={t('Sort by')}>
        <h2>{t('Sort by')}</h2>
        {[['recommended', 'Recommended'], ['newest', 'Newest'], ['priceLow', 'Price: low to high'], ['priceHigh', 'Price: high to low'], ['name', 'Name']].map(([value, label]) =>
          <button key={value} type="button" className={sort === value ? 'selected' : 'light'} aria-pressed={sort === value} onClick={() => chooseSort(value)}>{t(label)}</button>)}
      </div>}
    </div>
    <p>{t('Services found')} · {results.length}</p><DataState data={data} error={error} retry={retry} t={t} />
    {results.map(p => <ServiceCard key={p.id} post={p} t={t} go={go} />)}
  </section>;
}

function Details({ t, back, go, post: p, pickup, drop }) {
  return <section className="stack"><ScreenTitle title="Service Details" back={back} t={t} />
    <ServiceImage post={p} className="detail-image" /><span className="pill">{t(p.available ? 'Available' : 'Not available')}</span>
    <h1>{p.title}</h1><p>{p.providerName} · {p.village}</p><DistanceBadge km={p.distanceKm} t={t} /><h2>{price(p)}</h2>
    {p.lat != null && p.lng != null && <section className="detail-location"><h2>{t('Service location')}</h2>
      <p>{t('Approximate location shown to protect the provider’s privacy.')}</p>
      <ServiceLocationMap position={{ lat: Math.round(Number(p.lat) * 1000) / 1000, lng: Math.round(Number(p.lng) * 1000) / 1000 }} t={t} approximate />
    </section>}
    <h2>{t('What is included')}</h2><p>{p.about || t('Contact the provider for details.')}</p>
    <div className="row"><a className="btn light" href={call(p.phone)}>{t('Call Provider')}</a><button disabled={!p.available} onClick={() => go('request', { post: p, pickup, drop })}>{t('Request Service')}</button></div>
  </section>;
}

function RequestForm({ t, back, go, toast, post, village, pickup, drop, profile }) {
  const verifiedPhone = String(profile.phone || localStorage.getItem('vs-phone') || '').replace(/^\+91/, '').replace(/\D/g, '').slice(-10);
  const [timing, setTiming] = useState('now');
  const [scheduled, setScheduled] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async e => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const date = new Date(scheduled);
    if (timing === 'later' && (Number.isNaN(date.getTime()) || date.getTime() <= Date.now())) {
      toast('Choose a future date and time'); return;
    }
    const when = timing === 'now' ? 'Now' : 'Scheduled: ' + date.toISOString();
    setBusy(true);
    try {
      const result = await api.sendRequest({ postId: post.id, customerName: fields.name, customerPhone: fields.phone,
        pickup: fields.pickup || fields.landmark, dropPlace: fields.drop || '', whenNeeded: when,
        details: fields.notes || '' });
      go('confirm', { id: result.id, title: post.title, when });
    } catch (err) { toast(err.message); setBusy(false); }
  };
  return <section className="stack request-screen"><ScreenTitle title="Request Service" back={back} t={t} />
    <div className="selected-service"><ServiceImage post={post} /><div><h2>{post.title}</h2><p>{post.providerName} · {price(post)}</p></div></div>
    <form onSubmit={submit}>
      <label>{t('Your name')}<input name="name" required maxLength="40" defaultValue={profile.name} placeholder={exampleText(t, 'Muthu Kumar')} /></label>
      <label>{t('Mobile number')}<input name="phone" type="tel" inputMode="numeric" maxLength={10} required pattern="[6-9][0-9]{9}" value={verifiedPhone} readOnly /></label>
      {post.category === 'Bike Taxi' && <><label>{t('Pickup place')}<input name="pickup" required defaultValue={pickup} maxLength="100" placeholder={exampleText(t, 'Village bus stop')} /></label><label>{t('Drop place')}<input name="drop" required defaultValue={drop} maxLength="100" placeholder={exampleText(t, 'Government hospital')} /></label></>}
      <label>{t('Landmark')}<input name="landmark" maxLength="100" defaultValue={profile.landmark} placeholder={exampleText(t, 'Near the village bus stop')} /></label>
      <h2>{t('When do you need it?')}</h2><div className="chips">
        {[['now', 'Now'], ['later', 'Schedule for later']].map(([value, label]) => <button type="button" key={value} aria-pressed={timing === value} className={timing === value ? 'selected' : 'light'} onClick={() => setTiming(value)}>{t(label)}</button>)}
      </div>
      {timing === 'later' && <label>{t('Date and time')}<input type="datetime-local" required min={localDateTime(new Date())} value={scheduled} onChange={e => setScheduled(e.target.value)} /></label>}
      {timing === 'now' && post.category === 'Bike Taxi' && <small>{t('Request a pickup as soon as possible. The rider must accept first.')}</small>}
      <label>{t('Details')}<textarea name="notes" maxLength="300" placeholder={exampleText(t, 'Plough two acres of paddy field')} /></label>
      <button disabled={busy}>{t('Send Service Request')}</button>
    </form>
  </section>;
}

function RequestList({ t, toast }) {
  const [filter, setFilter] = useState('All');
  const [data, error, retry] = useData(() => api.sentRequests(), []);
  const rows = (data || []).filter(r => filter === 'All' || (filter === 'Pending' ? r.status === 'PENDING' : r.status === 'ACCEPTED'));
  const cancel = async id => {
    try { await api.setStatus(id, 'CANCELLED'); retry(); } catch (err) { toast(err.message); }
  };
  return <section className="stack requests-screen"><h1>{t('My Requests')}</h1>
    <div className="chips">{['All', 'Pending', 'Confirmed'].map(f => <button key={f} className={filter === f ? 'selected' : 'light'} onClick={() => setFilter(f)}>{t(f)}</button>)}</div>
    <DataState data={data} error={error} retry={retry} t={t} />
    {data?.length > 0 && !rows.length && <p className="notice">{t('No requests match this filter.')}</p>}
    {rows.map(r => <article key={r.id} className="stack"><div className="section-heading"><small>#{r.id.slice(0, 8)}</small><span className="pill">{t(r.status)}</span></div>
      <h2>{r.serviceTitle}</h2><p>{r.providerName}</p><p>{displayWhen(r.whenNeeded, t)}</p>
      <div className="row"><a className="btn light" href={call(r.providerPhone)}>{t('Call')}</a>
      {['PENDING', 'ACCEPTED'].includes(r.status) && <button className="light" onClick={() => cancel(r.id)}>{t('Cancel request')}</button>}</div>
    </article>)}
  </section>;
}

function Provide({ t, toast, village, initialTab, profile }) {
  const [tab, setTab] = useState(initialTab || 'Post service');
  const [editing, setEditing] = useState(null);
  const [available, setAvailable] = useState(true);
  const [saving, setSaving] = useState(false);
  const done = () => { setEditing(null); setAvailable(true); setSaving(false); setTab('My posts'); };
  const select = next => { setEditing(null); setAvailable(true); setTab(next); };
  return <section className="stack"><div className="provide-heading">
    <div><h1>{t('Provide')}</h1><p>{t('Post your service so customers can call you')}</p></div>
    {tab === 'Post service' && <Toggle checked={available} onChange={setAvailable} disabled={saving}>{t('Available')}</Toggle>}
    </div>
    <div className="chips">{['Post service', 'My posts', 'Incoming'].map(x => <button key={x} disabled={saving} className={tab === x ? 'selected' : 'light'} onClick={() => select(x)}>{t(x === 'Incoming' ? 'Requests' : x)}</button>)}</div>
    {tab === 'Post service' && <PostForm key={editing?.id || 'new'} t={t} toast={toast} village={village} post={editing} done={done}
      available={available} setSaving={setSaving} profile={profile} />}
    {tab === 'My posts' && <MyPosts t={t} toast={toast} edit={p => { setEditing(p); setAvailable(p.available); setTab('Post service'); }} />}
    {tab === 'Incoming' && <Incoming t={t} toast={toast} />}
  </section>;
}

function Notifications({ t, items, go }) {
  const labels = {
    PENDING: 'New service request', ACCEPTED: 'Request confirmed',
    DECLINED: 'Request declined', CANCELLED: 'Request cancelled',
  };
  return <section className="stack"><h1>{t('Notifications')}</h1>
    {!items.length && <p className="notice">{t('No notifications yet.')}</p>}
    {items.map(item => <article key={item.key} className="stack">
      <div className="section-heading"><span className="pill">{t(item.role === 'provider' ? 'Provider' : 'Customer')}</span>
        <small>{new Date(item.receivedAt).toLocaleString()}</small></div>
      <h2>{t(labels[item.status] || item.status)}</h2><p>{item.title}</p>
      <button className="light" onClick={() => item.role === 'provider' ? go('provide', { tab: 'Incoming' }) : go('requests')}>{t('View request')}</button>
    </article>)}
  </section>;
}

function PostForm({ t, toast, village, post, done, available, setSaving, profile }) {
  const verifiedPhone = String(profile.phone || localStorage.getItem('vs-phone') || '').replace(/^\+91/, '').replace(/\D/g, '').slice(-10);
  const [busy, setBusy] = useState(false);
  const [category, setCategory] = useState(post?.category || '');
  const [selectedVillage, setSelectedVillage] = useState(VILLAGES.includes(post?.village) ? post.village : VILLAGES.includes(profile.village) ? profile.village : village);
  const [unit, setUnit] = useState(post?.unit || '');
  const [position, setPosition] = useState(post?.lat != null && post?.lng != null ? { lat: post.lat, lng: post.lng } : null);
  const [locating, setLocating] = useState(false);
  const captureLocation = async () => {
    setLocating(true);
    const next = await getPosition();
    setLocating(false);
    if (next.lat == null) { toast('Location not available'); return; }
    setPosition(next);
  };
  const [file, setFile] = useState(null);
  const fileInput = useRef(null);
  const [preview, setPreview] = useState('');
  const [imageUrl, setImageUrl] = useState(post?.imageUrl || null);
  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const chooseImage = e => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type) || selected.size > 5 * 1024 * 1024) {
      toast('Choose a JPEG, PNG or WebP image up to 5 MB');
      e.target.value = '';
      return;
    }
    setFile(selected);
  };
  const changeCategory = e => {
    const next = e.target.value;
    setCategory(next);
    setUnit(DEFAULT_UNITS[next] || '');
  };
  const submit = async e => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const body = { ...fields, price: Number(fields.price), lat: position?.lat ?? null, lng: position?.lng ?? null, available };
    setBusy(true);
    setSaving(true);
    try {
      let savedUrl = imageUrl;
      if (file) {
        savedUrl = (await api.uploadImage(file)).url;
        setImageUrl(savedUrl);
        setFile(null);
        if (fileInput.current) fileInput.current.value = '';
      }
      body.imageUrl = savedUrl;
      await (post ? api.updatePost(post.id, body) : api.createPost(body)); toast('Saved'); done();
    }
    catch (err) { toast(err.message); setBusy(false); setSaving(false); }
  };
  const examples = { title: '45 HP Tractor with Cultivator', providerName: 'Ramesh Kumar', phone: '9876543210', price: '650', about: 'Tractor with cultivator for paddy fields.' };
  const defaults = { providerName: profile.name, phone: verifiedPhone };
  const input = (name, label, props = {}) => <label>{t(label)}<input name={name} defaultValue={name === 'phone' ? verifiedPhone : post?.[name] ?? defaults[name] ?? ''} placeholder={exampleText(t, examples[name])} {...props} /></label>;
  return <form onSubmit={submit}>
    <label>{t('Service type')}<select name="category" required value={category} onChange={changeCategory}><option value="" disabled>{exampleText(t, 'Tractor Rental')}</option>{CATEGORIES.map(c => <option key={c} value={c}>{t(c)}</option>)}</select></label>
    {input('title', 'Service title', { required: true, maxLength: 60 })}
    {input('providerName', 'Your name', { required: true, maxLength: 40 })}
    {input('phone', 'Mobile number', { type: 'tel', inputMode: 'numeric', maxLength: 10, required: true, pattern: '[6-9][0-9]{9}', readOnly: true })}
    <label>{t('Village')}<select name="village" required value={selectedVillage} onChange={e => setSelectedVillage(e.target.value)}>{VILLAGES.map(name => <option key={name} value={name}>{name}</option>)}</select></label>
    <div className="location-controls"><button type="button" className="light location-change" disabled={locating} onClick={captureLocation}>
      <LocationPin />{t(locating ? 'Getting location…' : position ? 'Update service location' : 'Add service location')}</button>
      {position && <button type="button" className="link" onClick={() => setPosition(null)}>{t('Remove location')}</button>}</div>
    <small>{t(position ? 'Service location added' : 'Add GPS to show distance to customers.')}</small>
    {position && <><small>{t('Your service location is saved with this listing. Only you can see the precise pin.')}</small>
      <div className="post-location-preview"><b>{t('Your service location')}</b>
        <ServiceLocationMap position={position} t={t} />
      </div></>}
    <div className="row">{input('price', 'Price (₹)', { type: 'number', required: true, min: 1, step: '0.01' })}
      <label>{t('Per')}<select name="unit" required value={unit} onChange={e => setUnit(e.target.value)}><option value="" disabled>{exampleText(t, 'hr')}</option>{['hr', 'day', 'trip', 'acre', 'visit', 'km', 'person'].map(u => <option key={u}>{u}</option>)}</select></label></div>
    <label>{t('About your service (optional)')}<textarea name="about" maxLength={200} defaultValue={post?.about || ''} placeholder={exampleText(t, examples.about)} /></label>
    <div className="photo-field">
      <span id="photo-label">{t('Service photo (optional)')}</span>
      <label className="photo-picker">
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" aria-labelledby="photo-label" onChange={chooseImage} />
        <span className="photo-picker-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 4 4"/></svg></span>
        <span className="photo-picker-text"><strong>{t('Choose photo')}</strong><small>{file?.name || t('Select an image from your device')}</small></span>
      </label>
    </div>
    {(preview || imageUrl) && <div className="photo-preview"><img src={preview || imageUrl} alt={t('Service photo')} />
      <button type="button" className="light" onClick={() => { setFile(null); setImageUrl(null); if (fileInput.current) fileInput.current.value = ''; }}>{t('Remove photo')}</button></div>}
    <small>{t('JPEG, PNG or WebP, up to 5 MB. Without a photo, the category image is shown.')}</small>
    <button disabled={busy}>{t(post ? 'Save changes' : 'Publish service')}</button>
  </form>;
}

function MyPosts({ t, toast, edit }) {
  const [data, error, retry] = useData(() => api.myPosts(), []);
  const [busy, setBusy] = useState(null);
  const update = async (p, available, remove = false) => {
    setBusy(p.id);
    try {
      if (remove) await api.deletePost(p.id);
      else await api.setAvailability(p.id, available);
      retry();
    } catch (err) { toast(err.message); } finally { setBusy(null); }
  };
  return <div className="stack"><DataState data={data} error={error} retry={retry} t={t} />
    {data?.map(p => <article key={p.id} className="stack"><ServiceImage post={p} /><h2>{p.title}</h2><p>{price(p)} · {p.village}</p>
      <Toggle checked={p.available} disabled={busy === p.id} onChange={v => update(p, v)}>{t(p.available ? 'Available' : 'Not available')}</Toggle>
      <div className="row"><button className="light" onClick={() => edit(p)}>{t('Edit')}</button><button className="light" onClick={() => { if (window.confirm(t('Remove this post?'))) update(p, false, true); }}>{t('Remove post')}</button></div>
    </article>)}
  </div>;
}

function Incoming({ t, toast }) {
  const [data, error, retry] = useData(() => api.incomingRequests(), []);
  const accept = async id => { try { await api.setStatus(id, 'ACCEPTED'); retry(); } catch (err) { toast(err.message); } };
  return <div className="stack"><div className="choices"><div className="metric"><b>{data?.filter(r => r.status === 'PENDING').length || 0}</b><span>{t('New requests')}</span></div>
    <div className="metric"><b>{data?.filter(r => r.status === 'ACCEPTED').length || 0}</b><span>{t('Active requests')}</span></div></div>
    <h2>{t('Incoming Requests')}</h2><DataState data={data} error={error} retry={retry} t={t} />
    {data?.map(r => <article key={r.id} className="stack"><small>#{r.id.slice(0, 8)} · {t(r.status)}</small><h2>{r.customerName}</h2>
      <p>{r.serviceTitle} · {displayWhen(r.whenNeeded, t)}</p>
      {r.pickup && <p>{t('Pickup place')} · {r.pickup}</p>}{r.dropPlace && <p>{t('Drop place')} · {r.dropPlace}</p>}<p>{r.details}</p>
      <div className="row"><a className="btn light" href={call(r.customerPhone)}>{t('Call')}</a>
        {r.status === 'PENDING' && <button onClick={() => accept(r.id)}>{t('Accept')}</button>}
        {r.status === 'ACCEPTED' && <span className="pill">{t('Confirmed')}</span>}</div>
    </article>)}
  </div>;
}

function Taxi({ t, go, back, location, setLocation, radiusKm, setRadiusKm, toast }) {
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [data, error, retry] = useData(() => api.search({ category: 'Bike Taxi', ...(location ? { ...location, radiusKm } : {}) }), [location, radiusKm]);
  return <section className="stack"><ScreenTitle title="Bike Taxi" back={back} t={t} />
    <LocationControl {...{ t, location, setLocation, radiusKm, setRadiusKm, toast }} />
    <label>{t('Pickup place')}<input value={pickup} onChange={e => setPickup(e.target.value)} placeholder={exampleText(t, 'Village bus stop')} /></label>
    <label>{t('Drop place')}<input value={drop} onChange={e => setDrop(e.target.value)} placeholder={exampleText(t, 'Government hospital')} /></label>
    <p>{t('Agree the fare with the rider before you travel.')}</p>
    <DataState data={data} error={error} retry={retry} t={t} />
    {data?.filter(p => !location || p.distanceKm != null).map(p => <article key={p.id} className="stack"><div className="selected-service"><ServiceImage post={p} /><div><h2>{p.providerName}</h2><p>{p.village} · {price(p)}</p><DistanceBadge km={p.distanceKm} t={t} /></div></div>
      <div className="row"><a className="btn light" href={call(p.phone)}>{t('Call')}</a><button disabled={!pickup.trim() || !drop.trim()} onClick={() => go('request', { post: p, pickup, drop })}>{t('Request')}</button></div>
    </article>)}
  </section>;
}

function ProfileSettings({ t, profile, village = '', save, forceOpen = false, onClose = () => {} }) {
  const [draft, setDraft] = useState(profile);
  const [editing, setEditing] = useState(false);
  useEffect(() => setDraft(profile), [profile]);
  useEffect(() => { if (forceOpen) setEditing(true); }, [forceOpen]);
  const change = (key, value) => setDraft(old => ({ ...old, [key]: value }));
  const submit = e => {
    e.preventDefault();
    if (save(Object.fromEntries(Object.entries(draft).map(([key, value]) => [key, value.trim()])))) { setEditing(false); onClose(); }
  };
  const name = profile.name || t('Guest user');
  const phone = profile.phone || localStorage.getItem('vs-phone') || '';
  const place = [profile.village || village, profile.landmark || ''].filter(Boolean).join(' · ') || t('Add your village and landmark');
  return <article className="settings-ref-profile-card">
    <div className="settings-ref-profile-top">
      <div className="settings-ref-avatar">{(name.trim()[0] || 'G').toUpperCase()}</div>
      <div className="settings-ref-profile-identity"><div className="settings-ref-profile-name">{name} </div><div className="settings-ref-profile-phone">{phone || t('Not signed in')}</div></div>
      <button className="settings-ref-edit" aria-expanded={editing} onClick={() => { setEditing(value => !value); if (editing) onClose(); }}><span className="settings-ref-symbol">edit</span>{editing ? t('Close') : t('Edit')}</button>
    </div>
    <div className="settings-ref-profile-location"><LocationPin /> <span>{place}</span></div>
    {editing && <form className="settings-ref-profile-editor" onSubmit={submit}>
      <label>{t('Your name')}<input value={draft.name} maxLength={40} onChange={e => change('name', e.target.value)} placeholder={exampleText(t, 'Muthu Kumar')} /></label>
      <label>{t('Verified mobile number')}<input type="tel" value={draft.phone || localStorage.getItem('vs-phone') || ''} readOnly placeholder={t('Login with mobile to verify your number')} /></label>
      <label>{t('Village')}<input value={draft.village} maxLength={60} onChange={e => change('village', e.target.value)} /></label>
      <label>{t('Landmark')}<input value={draft.landmark} maxLength={100} onChange={e => change('landmark', e.target.value)} placeholder={exampleText(t, 'Near the village bus stop')} /></label>
      <div className="settings-ref-form-actions"><button type="button" className="light" onClick={() => { setDraft(profile); setEditing(false); onClose(); }}>{t('Cancel')}</button><button type="submit">{t('Save profile')}</button></div>
    </form>}
  </article>;
}

