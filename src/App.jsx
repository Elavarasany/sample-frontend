import { useCallback, useEffect, useState } from 'react';
import { api, getPosition } from './api.js';
import { translator } from './i18n.js';

const CATS = {
  'Coolie / Labour': 'coolie', 'Tractor Rental': 'tractor', 'Goods Vehicle': 'goods', 'Spray Machine': 'spray',
  Harvester: 'harvester', JCB: 'jcb', Mason: 'mason', Electrician: 'electrician', Plumber: 'plumber',
  Carpenter: 'carpenter', Mechanic: 'mechanic', 'Bike Taxi': 'bike',
};
const art = (c) => `/art/${CATS[c] || 'tractor'}.svg`;
const tel = (n) => `tel:${n}`;

const NAV_ICONS = {
  home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-7h6v7"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></>,
  provide: <><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></>,
  requests: <><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="m10 3-.6 2.2-2 .9-2-.9-2 3.5 1.8 1.5v2.4l-1.8 1.5 2 3.5 2-.9 2 .9L10 21h4l.6-2.4 2-.9 2 .9 2-3.5-1.8-1.5v-2.4l1.8-1.5-2-3.5-2 .9-2-.9L14 3z"/></>,
};

function NavIcon({ name }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{NAV_ICONS[name]}</svg>;
}

export default function App() {
  const [lang, setLang] = useState(localStorage.getItem('vs-lang') || 'en');
  const [page, setPage] = useState({ name: 'home' });
  const [msg, setMsg] = useState('');
  const t = translator(lang);
  const toast = useCallback((m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); }, []);
  const go = (name, extra = {}) => { setPage({ name, ...extra }); window.scrollTo(0, 0); };
  const toggleLang = () => {
    const next = lang === 'en' ? 'ta' : 'en';
    localStorage.setItem('vs-lang', next);
    setLang(next);
  };
  useEffect(() => { if (localStorage.getItem('vs-token')) api.refresh().catch(() => {}); }, []);
  const p = { t, go, toast };

  return (
    <main>
      <header><div className="brand"><span className="brand-mark" aria-hidden="true">VS</span><b>Village Seva</b></div><button onClick={toggleLang}>{lang === 'en' ? 'தமிழ்' : 'English'}</button></header>
      {page.name === 'home' && <Home {...p} />}
      {page.name === 'search' && <Search key={page.category} {...p} category={page.category} />}
      {page.name === 'request' && <RequestForm {...p} post={page.post} />}
      {page.name === 'provide' && <Provide {...p} />}
      {page.name === 'requests' && <Requests {...p} kind="sent" />}
      {page.name === 'settings' && <Settings {...p} toggleLang={toggleLang} />}
      {msg && <div className="toast" role="status">{t(msg)}</div>}
      <nav aria-label="Main navigation">
        {[['home', 'Home'], ['search', 'Search'], ['provide', 'Provide'], ['requests', 'Requests'], ['settings', 'Settings']]
          .map(([id, label]) => (
            <button key={id} className={page.name === id ? 'on' : ''} aria-current={page.name === id ? 'page' : undefined} onClick={() => go(id)}><NavIcon name={id} /><span>{t(label)}</span></button>
          ))}
      </nav>
    </main>
  );
}

function Home({ t, go }) {
  return (
    <>
      <h1>{t('Service categories')}</h1>
      <div className="grid">
        {Object.keys(CATS).map((c) => (
          <button key={c} className="tile" onClick={() => go('search', { category: c })}>
            <img src={art(c)} alt="" /><span>{t(c)}</span>
          </button>
        ))}
      </div>
    </>
  );
}

/** Loads a list and exposes reload(); shows errors as a toast. */
function useList(load, toast) {
  const [items, setItems] = useState(null);
  const reload = useCallback(() => load().then(setItems).catch((e) => { setItems([]); toast(e.message); }), [load, toast]);
  useEffect(() => { reload(); }, [reload]);
  return [items, reload];
}

function State({ t, items }) {
  if (!items) return <p>{t('Loading… the server may take a minute to wake.')}</p>;
  return items.length ? null : <p>{t('Nothing here yet.')}</p>;
}

function Search({ t, go, toast, category: initial }) {
  const [category, setCategory] = useState(initial || '');
  const [q, setQ] = useState('');
  const [position, setPosition] = useState(null);
  const [items, setItems] = useState(null);
  useEffect(() => {
    let active = true;
    getPosition().then((pos) => { if (active) setPosition(pos); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (position === null) return;
    let active = true;
    const timer = setTimeout(() => {
      api.search({ ...position, radiusKm: 15, category, q: q.trim() })
        .then((results) => { if (active) setItems(results); })
        .catch((err) => { if (active) { setItems([]); toast(err.message); } });
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [position, category, q, toast]);
  const report = (id) => api.reportPost(id).then(() => toast('Reported')).catch((e) => toast(e.message));
  return (
    <>
      <input placeholder={t('Search name or village')} value={q} onChange={(e) => setQ(e.target.value)} />
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="">{t('All')}</option>
        {Object.keys(CATS).map((c) => <option key={c} value={c}>{t(c)}</option>)}
      </select>
      <State t={t} items={items} />
      {items?.map((s) => (
        <article key={s.id}>
          <img src={art(s.category)} alt="" />
          <h2>{s.title}</h2>
          <p>{s.providerName} • {s.village}{s.distanceKm != null && ` • ${s.distanceKm} km`}</p>
          <p><b>₹{s.price} / {s.unit}</b></p>
          {s.about && <p>{s.about}</p>}
          <div className="row">
            <a className="btn light" href={tel(s.phone)}>{t('Call')}</a>
            <button onClick={() => go('request', { post: s })}>{t('Request')}</button>
          </div>
          <button className="link" onClick={() => report(s.id)}>{t('Report')}</button>
        </article>
      ))}
    </>
  );
}

function Field({ label, children }) {
  return <label>{label}{children}</label>;
}

function RequestForm({ t, go, toast, post }) {
  const [busy, setBusy] = useState(false);
  const taxi = post.category === 'Bike Taxi';
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.sendRequest({ postId: post.id, ...Object.fromEntries(new FormData(e.target)) });
      toast('Request sent');
      go('requests');
    } catch (err) { toast(err.message); setBusy(false); }
  };
  return (
    <form onSubmit={submit}>
      <h1>{post.title}</h1>
      <Field label={t('Your name')}><input name="customerName" required maxLength="40" /></Field>
      <Field label={t('Mobile number')}><input name="customerPhone" required type="tel" pattern="[6-9][0-9]{9}" /></Field>
      {taxi && <>
        <Field label={t('Pickup place')}><input name="pickup" required maxLength="100" /></Field>
        <Field label={t('Drop place')}><input name="dropPlace" required maxLength="100" /></Field>
      </>}
      <Field label={t('When?')}><input name="whenNeeded" maxLength="60" /></Field>
      <Field label={t('Details')}><textarea name="details" maxLength="300" /></Field>
      <button disabled={busy}>{t('Send request')}</button>
      <button type="button" className="light" onClick={() => go('search')}>{t('Back')}</button>
    </form>
  );
}

function Provide({ t, toast }) {
  const [tab, setTab] = useState('post');
  const [editing, setEditing] = useState(null);
  const done = () => { setEditing(null); setTab('mine'); };
  return (
    <>
      <div className="row">
        {[['post', 'Post service'], ['mine', 'My posts'], ['in', 'Incoming']].map(([id, label]) => (
          <button key={id} className={tab === id ? '' : 'light'} onClick={() => { setEditing(null); setTab(id); }}>{t(label)}</button>
        ))}
      </div>
      {tab === 'post' && <PostForm key={editing?.id || 'new'} t={t} toast={toast} post={editing} done={done} />}
      {tab === 'mine' && <MyPosts t={t} toast={toast} edit={(s) => { setEditing(s); setTab('post'); }} />}
      {tab === 'in' && <Requests t={t} toast={toast} kind="incoming" />}
    </>
  );
}

const toInput = ({ id, distanceKm, ...rest }) => rest;

function PostForm({ t, toast, post, done }) {
  const [pos, setPos] = useState({ lat: post?.lat, lng: post?.lng });
  const [busy, setBusy] = useState(false);
  const locate = async () => {
    const found = await getPosition();
    if (found.lat == null) return toast('Location not available');
    setPos(found);
  };
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = { ...Object.fromEntries(new FormData(e.target)), ...pos, available: post?.available ?? true };
    try {
      await (post ? api.updatePost(post.id, body) : api.createPost(body));
      toast('Saved');
      done();
    } catch (err) { toast(err.message); setBusy(false); }
  };
  const input = (name, label, props) => (
    <Field label={t(label)}><input name={name} defaultValue={post?.[name] ?? ''} {...props} /></Field>
  );
  return (
    <form onSubmit={submit}>
      <Field label={t('Service type')}>
        <select name="category" defaultValue={post?.category}>
          {Object.keys(CATS).map((c) => <option key={c} value={c}>{t(c)}</option>)}
        </select>
      </Field>
      {input('title', 'Service title', { required: true, maxLength: 60 })}
      {input('providerName', 'Your name', { required: true, maxLength: 40 })}
      {input('phone', 'Mobile number', { required: true, type: 'tel', pattern: '[6-9][0-9]{9}' })}
      {input('village', 'Village', { required: true, maxLength: 60 })}
      {input('price', 'Price (₹)', { required: true, type: 'number', min: 1, step: '0.01' })}
      <Field label={t('Per')}>
        <select name="unit" defaultValue={post?.unit}>
          {['hr', 'day', 'trip', 'acre', 'visit', 'km', 'person'].map((u) => <option key={u}>{u}</option>)}
        </select>
      </Field>
      {input('about', 'About your service', { maxLength: 200 })}
      <button type="button" className="light" onClick={locate}>
        {t(pos.lat != null ? 'Location added' : 'Use my location')}
      </button>
      <button disabled={busy}>{t('Publish')}</button>
    </form>
  );
}

function MyPosts({ t, toast, edit }) {
  const [items, reload] = useList(api.myPosts, toast);
  const run = (action) => action.then(reload).catch((e) => toast(e.message));
  return (
    <>
      <State t={t} items={items} />
      {items?.map((s) => (
        <article key={s.id}>
          <h2>{s.title}</h2>
          <p>₹{s.price} / {s.unit} • {s.village}</p>
          <button className={s.available ? '' : 'light'}
            onClick={() => run(api.updatePost(s.id, { ...toInput(s), available: !s.available }))}>
            {t(s.available ? 'Available' : 'Not available')}
          </button>
          <div className="row">
            <button className="light" onClick={() => edit(s)}>{t('Edit')}</button>
            <button className="light" onClick={() => run(api.deletePost(s.id))}>{t('Delete')}</button>
          </div>
        </article>
      ))}
    </>
  );
}

function Requests({ t, toast, kind }) {
  const incoming = kind === 'incoming';
  const [items, reload] = useList(incoming ? api.incomingRequests : api.sentRequests, toast);
  useEffect(() => { const id = setInterval(reload, 30000); return () => clearInterval(id); }, [reload]);
  const set = (id, status) => api.setStatus(id, status).then(reload).catch((e) => toast(e.message));
  return (
    <>
      <State t={t} items={items} />
      {items?.map((r) => (
        <article key={r.id}>
          <small>{t(r.status)}</small>
          <h2>{r.serviceTitle}</h2>
          <p>{incoming ? r.customerName : r.providerName}</p>
          {r.pickup && <p>{r.pickup} → {r.dropPlace}</p>}
          <p>{r.whenNeeded} {r.details}</p>
          <div className="row">
            <a className="btn light" href={tel(incoming ? r.customerPhone : r.providerPhone)}>{t('Call')}</a>
            {incoming && r.status === 'PENDING' && <>
              <button onClick={() => set(r.id, 'ACCEPTED')}>{t('Accept')}</button>
              <button className="light" onClick={() => set(r.id, 'DECLINED')}>{t('Decline')}</button>
            </>}
            {!incoming && ['PENDING', 'ACCEPTED'].includes(r.status) && (
              <button className="light" onClick={() => set(r.id, 'CANCELLED')}>{t('Cancel')}</button>
            )}
          </div>
        </article>
      ))}
    </>
  );
}

function Settings({ t, toast, toggleLang }) {
  const [code, setCode] = useState('');
  const restore = () => api.recover(code).then(() => toast('Saved')).catch((e) => toast(e.message));
  return (
    <>
      <h1>{t('Settings')}</h1>
      <button className="light" onClick={toggleLang}>{t('Language')}: English / தமிழ்</button>
      <p>{t('Recovery code')}: <b>{localStorage.getItem('vs-recovery') || '—'}</b></p>
      <input value={code} onChange={(e) => setCode(e.target.value)} placeholder={t('Recovery code')} />
      <button onClick={restore} disabled={!code}>{t('Restore')}</button>
    </>
  );
}
