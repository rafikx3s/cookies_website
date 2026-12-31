import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, LogOut, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import logo from '../pics/crave-wordmark.png';
import { api, groups, formatPrice, type Catalog, type CatalogResponse, type Group } from './catalog';
import OrdersPanel from './OrdersPanel';
import OrderNotifications from './OrderNotifications';
import './admin.css';

const labels: Record<Group, string> = {
  cookies: 'Cookies', doughs: 'Doughs', chocolates: 'Chocolates', toppings: 'Toppings',
};
const singular: Record<Group, string> = {
  cookies: 'cookie', doughs: 'dough', chocolates: 'chocolate', toppings: 'topping',
};
const colorFields: Record<Group, string[]> = {
  cookies: ['doughFill', 'doughHighlight', 'doughShadow', 'chunkFill', 'chunkHighlight', 'drizzleFill'],
  doughs: ['doughFill', 'doughHighlight', 'doughShadow'],
  chocolates: ['chunkFill', 'chunkHighlight'],
  toppings: ['drizzleFill'],
};
const palette: Record<string, string> = {
  doughFill: '#C98A4B', doughHighlight: '#E6AF72', doughShadow: '#7A471E',
  chunkFill: '#2C150C', chunkHighlight: '#5A311E', drizzleFill: '#E59A3C',
};
function newItem(group: Group) {
  const colors = Object.fromEntries(colorFields[group].map(key => [key, palette[key]]));
  const base = { id: crypto.randomUUID(), name: '', price: 0 };
  if (group === 'cookies') return {
    ...base, category: 'Signature Bake', subtitle: '', description: '', image: '', thumbnail: '',
    previousPrice: '', variantLabel: 'Select box', variants: ['1 pc', '4 pcs', '6 pcs'],
    defaultVariant: '4 pcs', backgroundColor: '#FFF1C5', spotlightColor: '#F6CF6B',
    textColor: '#592F1B', accentColor: '#F3C677', shadowColor: 'rgba(26, 11, 4, 0.72)',
    visualConfig: colors,
  };
  return { ...base, note: '', image: '', ...colors };
}

function ItemEditor({ group, item, onClose, onSave, busy, serverError }: {
  group: Group; item: any; onClose: () => void; onSave: (item: any) => void; busy: boolean; serverError: string;
}) {
  const [draft, setDraft] = useState<any>(() => structuredClone(item));
  const [variants, setVariants] = useState((item.variants || []).join(', '));
  const [error, setError] = useState('');
  const set = (key: string, value: any) => setDraft((old: any) => ({ ...old, [key]: value }));
  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [onClose, busy]);
  function submit(event: React.FormEvent) {
    event.preventDefault();
    const price = Number(draft.price);
    if (!draft.name.trim() || draft.price === '' || !Number.isFinite(price) || price < 0) {
      setError('Enter a name and a valid non-negative price.'); return;
    }
    const result = { ...draft, name: draft.name.trim(), price };
    if (group === 'cookies') {
      result.variants = [...new Set(variants.split(',').map(v => v.trim()).filter(Boolean))];
      if (!result.variants.length) { setError('Add at least one box option.'); return; }
      if (!result.variants.includes(result.defaultVariant)) result.defaultVariant = result.variants[0];
      if (result.previousPrice === '' || result.previousPrice == null) delete result.previousPrice;
      else {
        result.previousPrice = Number(result.previousPrice);
        if (!Number.isFinite(result.previousPrice) || result.previousPrice < 0) { setError('Enter a valid previous price.'); return; }
      }
    }
    for (const key of ['image', 'thumbnail']) {
      if (result[key] && !/^(https:\/\/|\/(?!\/))/.test(result[key])) {
        setError('Image URLs must start with https:// or /.'); return;
      }
    }
    setError('');
    onSave(result);
  }
  const field = (key: string, label: string, options: { number?: boolean; multiline?: boolean; required?: boolean; hint?: string } = {}) =>
    <label className="admin-field" key={key}>
      <span>{label}</span>
      {options.multiline
        ? <textarea value={draft[key] ?? ''} onChange={e => set(key, e.target.value)} rows={3} required={options.required} maxLength={2000} />
        : <input type={options.number ? 'number' : 'text'} min={options.number ? 0 : undefined}
            step={options.number ? '0.01' : undefined} required={options.required} maxLength={options.number ? undefined : 2000}
            value={draft[key] ?? ''} onChange={e => set(key, e.target.value)} />}
      {options.hint && <small>{options.hint}</small>}
    </label>;
  return <div className="admin-overlay" onMouseDown={e => { if (e.target === e.currentTarget && !busy) onClose(); }}>
    <section className="admin-dialog" role="dialog" aria-modal="true" aria-labelledby="editor-title">
      <div className="admin-dialog-head">
        <h2 id="editor-title">{item.isNew ? 'Add' : 'Edit'} {singular[group]}</h2>
        <button className="admin-icon" onClick={onClose} disabled={busy} aria-label="Close editor"><X size={20} /></button>
      </div>
      <form onSubmit={submit}>
        <div className="admin-dialog-body">
          <div className="admin-fields">
            {field('name', 'Name', { required: true })}
            {field('price', 'Price (DA)', { number: true, required: true })}
            {group === 'cookies' ? <>
              {field('subtitle', 'Display subtitle')}
              {field('category', 'Category')}
              {field('description', 'Description', { multiline: true })}
              {field('details', 'Additional details', { multiline: true })}
              {field('previousPrice', 'Previous price (optional)', { number: true })}
              {field('variantLabel', 'Box option label')}
              <label className="admin-field"><span>Box options</span><input value={variants} onChange={e => setVariants(e.target.value)} required /><small>Separate options with commas.</small></label>
              <label className="admin-field"><span>Default box option</span>
                <select value={draft.defaultVariant} onChange={e => set('defaultVariant', e.target.value)}>
                  {[...new Set([draft.defaultVariant, ...variants.split(',').map(v => v.trim()).filter(Boolean)])].map((v: any) => <option key={v} value={v}>{v}</option>)}
                </select>
              </label>
              {field('image', 'Image URL (optional)')}
              {field('thumbnail', 'Thumbnail URL (optional)')}
            </> : <>
              {group !== 'toppings' && field('note', 'Description')}
              {field('image', 'Image URL (optional)')}
            </>}
          </div>
          <h3 className="admin-section-title">Appearance</h3>
          <div className="admin-colors">
            {colorFields[group].map(key => <label className="admin-color" key={key}>
              <input type="color" value={(group === 'cookies' ? draft.visualConfig?.[key] : draft[key]) || palette[key]}
                onChange={e => group === 'cookies'
                  ? set('visualConfig', { ...draft.visualConfig, [key]: e.target.value })
                  : set(key, e.target.value)} />
              <span>{key.replace(/([A-Z])/g, ' $1')}</span>
            </label>)}
            {group === 'cookies' && ['backgroundColor', 'spotlightColor'].map(key => <label className="admin-color" key={key}>
              <input type="color" value={draft[key]} onChange={e => set(key, e.target.value)} />
              <span>{key.replace(/([A-Z])/g, ' $1')}</span>
            </label>)}
          </div>
          {(error || serverError) && <p className="admin-error" role="alert">{error || serverError}</p>}
        </div>
        <div className="admin-dialog-foot">
          <button type="button" className="admin-secondary" onClick={onClose} disabled={busy}>Cancel</button>
          <button className="admin-primary" disabled={busy} type="submit"><Check size={17} /> {busy ? 'Saving…' : 'Save item'}</button>
        </div>
      </form>
    </section>
  </div>;
}

export default function AdminPanel() {
  const [section, setSection] = useState<'catalog' | 'orders'>('catalog');
  const [auth, setAuth] = useState<'checking' | 'in' | 'out'>('checking');
  const [password, setPassword] = useState('');
  const [data, setData] = useState<CatalogResponse | null>(null);
  const [group, setGroup] = useState<Group>('cookies');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<any>(null);
  const [deleting, setDeleting] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  async function load() { setData(await api<CatalogResponse>('/api/catalog')); }
  useEffect(() => {
    api<{ authenticated: boolean }>('/api/admin/session').then(async result => {
      setAuth(result.authenticated ? 'in' : 'out');
      if (result.authenticated) await load();
    }).catch(err => { setAuth('out'); setError(err.message); });
  }, []);
  async function login(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      await api('/api/admin/login', 'POST', { password });
      await load(); setPassword(''); setAuth('in');
    } catch (err: any) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function logout() {
    setBusy(true); setError('');
    try { await api('/api/admin/logout', 'POST', {}); setAuth('out'); setData(null); setNotice(''); }
    catch (err: any) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function persist(catalog: Catalog, message: string) {
    if (!data) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const saved = await api<CatalogResponse>('/api/admin/catalog', 'PUT', { catalog, revision: data.revision });
      setData(saved); setEditing(null); setDeleting(null); setNotice(message);
    } catch (err: any) { setError(err.message); }
    finally { setBusy(false); }
  }
  function saveItem(item: any) {
    if (!data) return;
    const { isNew, ...clean } = item;
    const items = isNew ? [...data.catalog[group], clean] : data.catalog[group].map(v => v.id === clean.id ? clean : v);
    void persist({ ...data.catalog, [group]: items }, 'Item saved successfully.');
  }
  async function reload() {
    setBusy(true); setError('');
    try { await load(); setEditing(null); setDeleting(null); setNotice('Catalog reloaded.'); }
    catch (err: any) { setError(err.message); }
    finally { setBusy(false); }
  }
  const items = (data?.catalog[group] || []).filter(item =>
    (item.name + ' ' + (item.subtitle || '')).toLowerCase().includes(query.toLowerCase()));
  return <div className="admin-app">
    <header className="admin-header">
      <a href="/" className="admin-brand"><img src={logo} alt="Crave" /><span>Owner dashboard</span></a>
      <div className="admin-header-actions">
        <a href="/" className="admin-secondary"><ArrowLeft size={16} /> Storefront</a>
        {auth === 'in' && <button className="admin-secondary" onClick={logout} disabled={busy}><LogOut size={16} /> Sign out</button>}
      </div>
    </header>
    {auth !== 'in' ? <main className="admin-login">
      <h1>Owner sign in</h1><p>Sign in to manage your cookie menu.</p>
      {auth === 'checking' ? <p>Checking session…</p> : <form onSubmit={login}>
        <label className="admin-field"><span>Owner password</span>
          <input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
        </label>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <button className="admin-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>}
    </main> : <main className="admin-main">
      <OrderNotifications onOpenOrders={() => setSection('orders')} />
      <nav className="admin-tabs admin-sections" aria-label="Dashboard sections">
        <button className={section === 'catalog' ? 'active' : ''} onClick={() => setSection('catalog')}>Menu catalog</button>
        <button className={section === 'orders' ? 'active' : ''} onClick={() => setSection('orders')}>Orders</button>
      </nav>
      {section === 'orders' ? <OrdersPanel /> : <>
      <div className="admin-intro"><p className="admin-eyebrow">Crave management</p><h1>Menu catalog</h1>
        <p>Manage cookies and the ingredients customers can choose.</p></div>
      <nav className="admin-tabs" aria-label="Catalog sections">
        {groups.map(g => <button key={g} className={group === g ? 'active' : ''} onClick={() => { setGroup(g); setQuery(''); setError(''); setNotice(''); }}>
          {labels[g]} <span>{data?.catalog[g].length ?? 0}</span>
        </button>)}
      </nav>
      {error && <div className="admin-error" role="alert">{error} <button onClick={reload} disabled={busy}>Reload catalog</button></div>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      <div className="admin-toolbar">
        <label className="admin-search"><Search size={18} /><input aria-label="Search items" placeholder={'Search ' + labels[group].toLowerCase()} value={query} onChange={e => setQuery(e.target.value)} /></label>
        <button className="admin-primary" disabled={!data || busy} onClick={() => setEditing({ ...newItem(group), isNew: true })}><Plus size={18} /> Add {singular[group]}</button>
      </div>
      {!data ? <p>Loading catalog…</p> : <div className="admin-list">
        {items.map(item => <article className="admin-row" key={item.id}>
          <div className="admin-swatch" style={{ background: item.visualConfig?.doughFill || item.doughFill || item.chunkFill || item.drizzleFill || '#F4CF70' }} />
          <div className="admin-item-info"><h2>{item.name}</h2><p>{item.subtitle || item.note || labels[group]} · {formatPrice(item.price)}</p></div>
          <div className="admin-row-actions">
            <button className="admin-secondary" onClick={() => setEditing(item)} disabled={busy}><Pencil size={16} /> Edit</button>
            <button className="admin-delete" onClick={() => setDeleting(item)} disabled={busy} aria-label={'Delete ' + item.name}><Trash2 size={16} /> <span>Delete</span></button>
          </div>
        </article>)}
        {!items.length && <div className="admin-empty">No {labels[group].toLowerCase()} found.</div>}
      </div>}
      </>}
    </main>}
    {editing && <ItemEditor key={editing.id} group={group} item={editing} busy={busy} serverError={error} onClose={() => { setEditing(null); setError(''); }} onSave={saveItem} />}
    {deleting && <div className="admin-overlay"><section className="admin-confirm" role="alertdialog" aria-modal="true" aria-labelledby="delete-title">
      <h2 id="delete-title">Delete {deleting.name}?</h2><p>This removes it from the live catalog.</p>
      {error && <p className="admin-error">{error}</p>}
      <div className="admin-dialog-foot"><button className="admin-secondary" disabled={busy} onClick={() => setDeleting(null)}>Cancel</button>
        <button className="admin-delete" disabled={busy} onClick={() => data && void persist({ ...data.catalog, [group]: data.catalog[group].filter(v => v.id !== deleting.id) }, 'Item deleted.')}>Delete item</button>
      </div>
    </section></div>}
  </div>;
}
