'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

type Ticket = {
  id: string;
  ticket_number: string;
  customer_name: string;
  customer_phone: string | null;
  service_type: string | null;
  status: 'waiting' | 'called' | 'serving' | 'completed' | 'cancelled';
  priority: boolean;
  created_at: string;
};

let client: SupabaseClient | null = null;
function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!client) client = createClient(url, key);
  return client;
}

const activeStatuses = ['waiting', 'called', 'serving'];

export default function Home() {
  const [qrLocations, setQrLocations] = useState<{ id: string; name: string }[]>([]);
  const [configured, setConfigured] = useState(true);
  const [sessionReady, setSessionReady] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signedIn, setSignedIn] = useState(false);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('Sign in with your LumiQueue administrator account.');
  const [lastUpdated, setLastUpdated] = useState('');

  const refresh = useCallback(async () => {
    const db = getSupabase();
    if (!db) return;
    const { data, error } = await db.rpc('admin_get_queue');
    if (error) {
      setNotice(`Could not load queue: ${error.message}`);
      return;
    }
    setTickets((data ?? []) as Ticket[]);
    setLastUpdated(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
  }, []);

  useEffect(() => {
    const db = getSupabase();
    if (!db) {
      setConfigured(false);
      setSessionReady(true);
      setNotice('Add your Supabase Project URL and publishable key to the deployment settings.');
      return;
    }
    db.auth.getSession().then(({ data }) => {
      setSignedIn(!!data.session);
      setSessionReady(true);
    });
    const { data: listener } = db.auth.onAuthStateChange((_event, session) => {
      setSignedIn(!!session);
      if (session) {
  setNotice('Signed in. Loading your location queue...');
  loadQrLocations();
} else {
  setTickets([]);
  setQrLocations([]);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    refresh();
    const timer = window.setInterval(refresh, 10000);
    return () => window.clearInterval(timer);
  }, [signedIn, refresh]);

  async function loadQrLocations() {
  const db = getSupabase();
  if (!db) return;

  const { data, error } = await db
    .from('locations')
    .select('id, name')
    .eq('is_active', true)
    .order('name');

  if (error) {
    setNotice(`Could not load QR locations: ${error.message}`);
    return;
  }

  setQrLocations(data || []);
  }
async function signIn(e: FormEvent) {
  e.preventDefault();

  const db = getSupabase();

  if (!db) {
    setNotice('Supabase is not configured.');
    return;
  }

  setBusy(true);
  setNotice('Connecting to Supabase...');

  try {
    const { error } = await db.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setNotice(`Sign-in failed: ${error.message}`);
    } else {
      setPassword('');
      setNotice('Signed in successfully.');
    }
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Unexpected connection error.';

    setNotice(`Sign-in error: ${message}`);
  } finally {
    setBusy(false);
  }
}
async function updateTicket(id: string, status: Ticket['status']) {
  const db = getSupabase();
  if (!db) return;

  const ticket = tickets.find(t => t.id === id);

  if (status === 'called' && !ticket?.customer_phone) {
    setNotice('Customer has no phone number.');
    return;
  }

  setBusy(true);

  try {
    const { data, error } = await db.rpc('admin_update_ticket', {
      p_ticket_id: id,
      p_status: status
    });

    if (error || !data) {
      setNotice(error?.message || 'Ticket update failed.');
      return;
    }

    if (status === 'called' && ticket?.customer_phone)
    {
      
      const { data: sessionData } = await db.auth.getSession();
      const token = sessionData.session?.access_token;

      if (!token) {
        setNotice('Ticket called, but SMS was not sent.');
        await refresh();
        return;
      }

      const response = await fetch('/api/send-sms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          phone: ticket.customer_phone,
          ticketNumber: ticket.ticket_number,
          customerName: ticket.customer_name
        })
      });

      const result = await response.json();

      if (!response.ok) {
        setNotice(`Ticket called, but SMS failed: ${result.error || 'Unknown error'}`);
      } else {
        setNotice('Ticket called and SMS notification sent!');
      }
    } else {
      setNotice(`Ticket updated to ${status}.`);
    }

    await refresh();
  } catch (error) {
    setNotice('Something went wrong. Please try again.');
    await refresh();
  } finally {
    setBusy(false);
  }
}

async function callNextCustomer() {
  const db = getSupabase();
  if (!db) return;

  const nextTicket = tickets
    .filter(ticket => ticket.status === 'waiting')
    .sort(
      (a, b) =>
        new Date(a.created_at).getTime() -
        new Date(b.created_at).getTime()
    )[0];

  if (!nextTicket) {
    setNotice('No customers are waiting.');
    return;
  }

  if (!nextTicket.customer_phone) {
    setNotice('Customer has no phone number.');
    return;
  }

  setBusy(true);

  try {
    const { data, error } = await db.rpc(
      'admin_update_ticket',
      {
        p_ticket_id: nextTicket.id,
        p_status: 'called'
      }
    );

    if (error || !data) {
      setNotice(error?.message || 'Ticket update failed.');
      return;
    }

    const { data: sessionData } =
      await db.auth.getSession();

    const token = sessionData.session?.access_token;

    if (!token) {
      setNotice('Customer called, but SMS was not sent.');
      await refresh();
      return;
    }

    const response = await fetch('/api/send-sms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        phone: nextTicket.customer_phone,
        ticketNumber: nextTicket.ticket_number,
        customerName: nextTicket.customer_name
      })
    });

    const result = await response.json();

    if (!response.ok) {
      setNotice(
        `Customer called, but SMS failed: ${result.error || 'Unknown error'}`
      );
    } else {
      setNotice('Customer called and SMS notification sent!');
    }

    await refresh();
  } catch (error) {
    setNotice('Something went wrong. Please try again.');
    await refresh();
  } finally {
    setBusy(false);
  }

  }

  async function signOut() {
    const db = getSupabase();
    if (!db) return;
    await db.auth.signOut();
    setNotice('You are signed out.');
  }

  const waiting = tickets.filter(t => t.status === 'waiting').length;
  const called = tickets.filter(t => t.status === 'called').length;
  const serving = tickets.filter(t => t.status === 'serving').length;

  return <main className="shell">
    <header className="topbar">
      <div className="brandmark">LQ</div>
      <div className="brandcopy"><strong>LumiQueue</strong><span>Queue management</span></div>
      <div className="topright"><span className="secure"><i /> ADMIN PORTAL</span>{signedIn && <button className="quiet signout" onClick={signOut}>Sign out</button>}</div>
    </header>

    <section className="intro">
      <p className="eyebrow">LOCATION OPERATIONS</p>
      <h1>Admin <em>dashboard</em></h1>
      <p>Monitor your queue and update each customer’s status.</p>
    </section>

    {!configured ? <section className="panel setup"><h2>Connect Supabase</h2><p>{notice}</p><p>In your hosting provider, add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, then redeploy.</p></section> : !sessionReady ? <section className="panel setup">Checking your secure session…</section> : !signedIn ? <section className="panel login">
      <div className="panelheading"><div><p className="eyebrow">ADMINISTRATOR ACCESS</p><h2>Welcome back</h2></div><span className="lock">▣</span></div>
      <form onSubmit={signIn}>
        <label htmlFor="email">Email address</label>
        <input id="email" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@example.com" required />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" required />
        <button className="primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in securely'} <b>→</b></button>
      </form>
      <p className="smallnote">Use the administrator email and password you created in Supabase Authentication.</p>
    </section> : <>
      <section className="stats">
        <article className="stat"><span>WAITING</span><strong>{waiting}</strong><small>Customers in line</small></article>
        <article className="stat"><span>CALLED</span><strong>{called}</strong><small>Asked to come forward</small></article>
        <article className="stat"><span>IN SERVICE</span><strong>{serving}</strong><small>Currently being served</small></article>
      </section>
      <section className="panel queue">
        <div className="panelheading queueheading"><div><p className="eyebrow">LIVE OPERATIONS</p><h2>Customer queue</h2></div> <button className="action" disabled={busy || waiting === 0} onClick={callNextCustomer}>Call Next Customer</button>  <button className="refresh" onClick={refresh}>↻ Refresh</button></div>
        <div className="queuebar"><span><i /> Connected session</span><span>{lastUpdated ? `Updated ${lastUpdated}` : 'Loading queue…'}</span></div>
        {tickets.length === 0 ? <div className="empty"><div className="emptyicon">✓</div><strong>No active tickets</strong><p>When customers join this location’s queue, their tickets will appear here.</p></div> : <div className="ticketlist">
          {tickets.filter(t => activeStatuses.includes(t.status)).map(ticket => <article className="ticket" key={ticket.id}>
            <div className="ticketid"><strong>{ticket.ticket_number}</strong><span>{ticket.priority ? 'Priority' : ticket.service_type || 'Standard service'}</span></div>
            <div className="customer"><strong>{ticket.customer_name}</strong><span>{new Date(ticket.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span></div>
            <span className={`status ${ticket.status}`}>{ticket.status}</span>
            <div className="ticketactions">
              {ticket.status === 'waiting' && <button className="action" disabled={busy} onClick={() => updateTicket(ticket.id, 'called')}>Call</button>}
              {ticket.status === 'called' && <button className="action" disabled={busy} onClick={() => updateTicket(ticket.id, 'serving')}>Start service</button>}
              {ticket.status === 'serving' && <button className="action done" disabled={busy} onClick={() => updateTicket(ticket.id, 'completed')}>Complete</button>}
            </div>
          </article>)}
        </div>}
      </section>
      
      <section className="panel">
        <h2>QR Code Management</h2>
        <p>Scan to join the LumiQueue customer queue.</p>

        {qrLocations.map((location) => {
          const checkInUrl =
            `${window.location.origin}/check-in?location=${location.id}`;

          const qrImage =
            `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(checkInUrl)}`;

          return (
            <div key={location.id} style={{
              padding: "20px",
              marginBottom: "20px",
              textAlign: "center",
              border: "1px solid #ddd",
              borderRadius: "12px"
            }}>
              <h3>{location.name}</h3>

              <img
                src={qrImage}
                alt={`QR code for ${location.name}`}
                width="200"
                height="200"
              />

              <p>
                <a href={checkInUrl} target="_blank">
                  Open customer check-in
                </a>
              </p>

              <button
                type="button"
                onClick={() =>
                  navigator.clipboard.writeText(checkInUrl)
                }
              >
                Copy Check-in Link
              </button>

              <p>
                <a href={qrImage}
                   download={`LumiQueue-${location.name}-QR.png`}
                   target="_blank">
                  Download QR Code
                </a>
              </p>
            </div>
          );
        })}
      </section>

    </>}

    <div className="notice" role="status">{notice}</div>
    <footer>© {new Date().getFullYear()} LumiQueue · LumiSD</footer>
  </main>;
}
