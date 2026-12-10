
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  return createClient(url, key);
}
type Ticket = {
  ticket_number: string;
  status: string;
  service_type: string;
  created_at: string;
};

export default function TrackTicket() {
  const [ticketNumber, setTicketNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(false);
const [message, setMessage] = useState('');
const [autoRefresh, setAutoRefresh] = useState(false);
  async function trackTicket(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setTicket(null);
const supabase = getSupabase();

if (!supabase) {
  setLoading(false);
  setMessage("Supabase is not configured.");
  return;
}
    
    const { data, error } = await supabase.rpc(
      'customer_track_ticket',
      {
        p_ticket_number: ticketNumber.trim(),
        p_customer_phone: phone.trim()
      }
    );

    setLoading(false);

    if (error) {
      setMessage(`Unable to track your ticket: ${error.message}`);
      return;
    }

    if (!data || data.length === 0) {
      setMessage('Ticket not found. Check your ticket number and phone number.');
      return;
    }

    setTicket(data[0] as Ticket);
    setAutoRefresh(true);


    
  }

 useEffect(() => {
  if (!autoRefresh || !ticket) return;

  const interval = setInterval(async () => {
    const db = getSupabase();

if (!db) {
  setAutoRefresh(false);
  return;
}

const { data, error } = await db.rpc(
      'customer_track_ticket',
      {
        p_ticket_number: ticketNumber.trim(),
        p_customer_phone: phone.trim()
      }
    );

    if (!error && data && data.length > 0) {
      setTicket(data[0] as Ticket);

      if (
        data[0].status === 'completed' ||
        data[0].status === 'cancelled'
      ) {
        setAutoRefresh(false);
      }
    }
  }, 10000);

  return () => clearInterval(interval);
}, [autoRefresh, ticket, ticketNumber, phone]);
  const statusLabels: Record<string, string> = {
    waiting: 'Waiting',
    called: 'Please come forward',
    serving: 'Currently being served',
    completed: 'Service completed',
    cancelled: 'Cancelled'
  };

  return (
    <main style={{
      minHeight: '100vh',
      background: '#f0f7f6',
      padding: '40px 20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{
        maxWidth: '550px',
        margin: 'auto',
        background: 'white',
        padding: '35px',
        borderRadius: '20px'
      }}>
        <h1 style={{
          textAlign: 'center',
          color: '#168354',
          fontSize: '38px'
        }}>
          LumiQueue
        </h1>

        <h2 style={{ textAlign: 'center', color: '#14283b' }}>
          Track Your Ticket
        </h2>

        <p style={{ textAlign: 'center', color: '#64748b' }}>
          Enter your ticket number and phone number to check your queue status.
        </p>

        <form onSubmit={trackTicket}>
          <label>Ticket Number</label>
          <input
            value={ticketNumber}
            onChange={e => setTicketNumber(e.target.value)}
            placeholder="Example: 005"
            required
            style={inputStyle}
          />

          <label>Phone Number</label>
          <input
            type="tel"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="Enter your phone number"
            required
            style={inputStyle}
          />

          <button
            type="submit"
            disabled={loading}
            style={buttonStyle}
          >
            {loading ? 'Checking...' : 'Track My Ticket'}
          </button>
        </form>

        {message && (
          <p style={{ color: '#b42318', marginTop: '20px' }}>
            {message}
          </p>
        )}

        {ticket && (
          <div style={{
            marginTop: '30px',
            padding: '25px',
            borderRadius: '15px',
            background: '#eaf7f0',
            textAlign: 'center'
          }}>
            <h2>Your Ticket Number</h2>
            <h1 style={{
              fontSize: '48px',
              color: '#168354'
            }}>
              {ticket.ticket_number}
            </h1>

            <h2>Current Status</h2>
            <h2 style={{ color: '#168354' }}>
              {statusLabels[ticket.status] || ticket.status}
            </h2>

            <p>Service: {ticket.service_type}</p>
            <p>
  Waiting Time: {
    Math.max(
      0,
      Math.floor(
        (Date.now() - new Date(ticket.created_at).getTime()) / 60000
      )
    )
  } minutes
</p>

            <p>Please check again for status updates.</p>
          </div>
        )}

        <p style={{
          textAlign: 'center',
          color: '#888',
          marginTop: '30px'
        }}>
          Powered by LumiQueue
        </p>
      </div>
    </main>
  );
}

const inputStyle = {
  display: 'block',
  width: '100%',
  padding: '15px',
  margin: '10px 0 22px',
  border: '1px solid #ddd',
  borderRadius: '10px',
  boxSizing: 'border-box' as const,
  fontSize: '16px'
};

const buttonStyle = {
  width: '100%',
  padding: '17px',
  background: '#142f43',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '18px',
  cursor: 'pointer'
};
