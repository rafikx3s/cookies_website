import React, { useEffect, useRef, useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { api } from './catalog';
import notificationIcon from '../pics/favicon.svg';

type OrderNotice = { id: string; createdAt: string };
const enabledKey = 'crave-order-alerts-enabled';
const cursorKey = 'crave-order-alerts-cursor';
const memory: Record<string, string> = {};
function read(key: string) {
  try { return localStorage.getItem(key); }
  catch { return memory[key] ?? null; }
}
function write(key: string, value: string) {
  memory[key] = value;
  try { localStorage.setItem(key, value); } catch { /* Use memory for this tab. */ }
}
function cursor() {
  try { return JSON.parse(read(cursorKey) || 'null') as OrderNotice | null; }
  catch { return null; }
}
function saveCursor(order?: OrderNotice) {
  write(cursorKey, JSON.stringify(order || { id: '', createdAt: '' }));
}
async function locked(action: () => void) {
  if (navigator.locks) await navigator.locks.request('crave-order-alerts', action);
  else action();
}
async function fetchOrders() {
  return (await api<{ orders: OrderNotice[] }>('/api/admin/notifications')).orders;
}

export default function OrderNotifications({ onOpenOrders }: { onOpenOrders: () => void }) {
  const supported = typeof window !== 'undefined' && window.isSecureContext && 'Notification' in window;
  const [enabled, setEnabled] = useState(() => supported && Notification.permission === 'granted' && read(enabledKey) === 'true');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const openOrders = useRef(onOpenOrders);
  openOrders.current = onOpenOrders;

  function notify(title: string, body: string, tag: string) {
    const alert = new Notification(title, { body, tag, icon: notificationIcon });
    alert.onclick = () => { window.focus(); openOrders.current(); alert.close(); };
  }
  useEffect(() => {
    const sync = () => setEnabled(supported && Notification.permission === 'granted' && read(enabledKey) === 'true');
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('focus', sync);
    };
  }, [supported]);

  useEffect(() => {
    if (!enabled || !supported) return;
    let active = true;
    let running = false;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      if (!active || running) return;
      running = true;
      clearTimeout(timer);
      try {
        const orders = await fetchOrders();
        if (!active) return;
        await locked(() => {
          if (!active || read(enabledKey) !== 'true' || Notification.permission !== 'granted') return;
          const last = cursor();
          const newest = orders[0];
          if (!last) { saveCursor(newest); return; }
          if (!newest || newest.id === last.id) return;
          const index = orders.findIndex(order => order.id === last.id);
          const fresh = index >= 0 ? orders.slice(0, index) :
            orders.filter(order => !last.createdAt || order.createdAt > last.createdAt);
          if (!fresh.length) return;
          notify('Crave · New order', fresh.length === 1 ? 'A new cookie order has arrived.' :
            fresh.length + ' new cookie orders have arrived.', 'crave-order-' + newest.id);
          saveCursor(newest);
        });
        if (active) setMessage('');
      } catch {
        if (active) setMessage('Alerts could not refresh. Check your connection or sign in again.');
      } finally {
        running = false;
        if (active) timer = setTimeout(poll, document.hidden ? 60000 : 30000);
      }
    }
    const refresh = () => { if (!document.hidden) void poll(); };
    void poll();
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      active = false;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [enabled, supported]);

  async function toggle() {
    setMessage('');
    if (enabled) {
      write(enabledKey, 'false');
      setEnabled(false);
      return;
    }
    if (!supported) { setMessage('Desktop alerts require a supported browser and HTTPS.'); return; }
    setBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setMessage('Allow notifications in your browser settings to enable alerts.');
        return;
      }
      const orders = await fetchOrders();
      await locked(() => { saveCursor(orders[0]); write(enabledKey, 'true'); });
      setEnabled(true);
      setMessage('Desktop alerts enabled. Keep this admin page open.');
    } catch { setMessage('Could not enable alerts. Check your connection and sign-in.'); }
    finally { setBusy(false); }
  }
  function testAlert() {
    try { notify('Crave · Test alert', 'Your desktop order alerts are ready.', 'crave-test'); }
    catch { setMessage('Your browser could not display the test alert.'); }
  }
  return <section className="admin-alert-settings" aria-label="Order notifications">
    <div><strong>Desktop order alerts</strong><p>Keep this admin page open to receive new order alerts.</p></div>
    <div className="admin-alert-actions">
      <button className="admin-secondary" onClick={toggle} disabled={busy || !supported}>
        {enabled ? <BellOff size={16} /> : <Bell size={16} />} {enabled ? 'Disable alerts' : 'Enable alerts'}
      </button>
      {enabled && <button className="admin-secondary" onClick={testAlert}>Test alert</button>}
    </div>
    {!supported && <p role="status">Desktop alerts require a supported browser and HTTPS.</p>}
    {message && <p role="status">{message}</p>}
  </section>;
}
