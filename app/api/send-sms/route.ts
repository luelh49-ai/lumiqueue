
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Buffer } from 'node:buffer';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const auth = request.headers.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';

  if (!token) {
    return NextResponse.json(
      { error: 'Administrator sign-in required.' },
      { status: 401 }
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return NextResponse.json(
      { error: 'Supabase configuration missing.' },
      { status: 500 }
    );
  }

  const supabase = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: { Authorization: `Bearer ${token}` },
    },
  });

  const { data: user, error: authError } =
    await supabase.auth.getUser(token);

  if (authError || !user.user) {
    return NextResponse.json(
      { error: 'Invalid administrator session.' },
      { status: 401 }
    );
  }

  const { error: adminError } =
    await supabase.rpc('admin_get_queue');

  if (adminError) {
    return NextResponse.json(
      { error: 'Administrator access denied.' },
      { status: 403 }
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid request.' },
      { status: 400 }
    );
  }

  const phone =
    typeof body.phone === 'string'
      ? body.phone.replace(/[^\d+]/g, '')
      : '';

  const ticketNumber =
    typeof body.ticketNumber === 'string'
      ? body.ticketNumber.trim()
      : '';

  const customerName =
    typeof body.customerName === 'string'
      ? body.customerName.trim()
      : 'Customer';

  if (!/^\+[1-9]\d{7,14}$/.test(phone) || !ticketNumber) {
    return NextResponse.json(
      { error: 'Valid phone number and ticket required.' },
      { status: 400 }
    );
  }

  const sid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;

  if (!sid || !authToken || !from) {
    return NextResponse.json(
      { error: 'Twilio settings are incomplete.' },
      { status: 500 }
    );
  }

  const message =
    `Hello ${customerName}, your LumiQueue ticket ` +
    `${ticketNumber} has been called. Please come forward.`;

  const form = new URLSearchParams({
    To: phone,
    From: from,
    Body: message,
  });

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
    {
      method: 'POST',
      headers: {
        Authorization:
          'Basic ' +
          Buffer.from(`${sid}:${authToken}`).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
      cache: 'no-store',
    }
  );

  const result = await response.json();

  if (!response.ok) {
    return NextResponse.json(
      { error: result.message || 'SMS sending failed.' },
      { status: 502 }
    );
  }

  return NextResponse.json({
    success: true,
    messageSid: result.sid,
  });
}
