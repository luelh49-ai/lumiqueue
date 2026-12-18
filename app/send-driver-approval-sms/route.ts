import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Buffer } from "node:buffer";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";

  if (!token) {
    return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return NextResponse.json({ error: "Supabase configuration missing." }, { status: 500 });
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } }
  });

  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return NextResponse.json({ error: "Invalid session." }, { status: 401 });
  }

  const { data: isAdmin, error: adminError } =
  await supabase.rpc("is_lumiqueue_admin");

if (adminError || isAdmin !== true) {
  return NextResponse.json(
    { error: "Admin access denied." },
    { status: 403 }
  );
}
const body = await request.json();
const driverId = String(body.driverId || "");

if (!driverId) {
  return NextResponse.json(
    { error: "Driver ID is required." },
    { status: 400 }
  );
}

const { data: driver, error: driverError } = await supabase
  .from("taxi_drivers")
  .select("id, driver_name, mobile_number, queue_status")
  .eq("id", driverId)
  .maybeSingle();

if (driverError || !driver || driver.queue_status !== "approved") {
  return NextResponse.json(
    { error: "Approved driver not found." },
    { status: 404 }
  );
}

let phone = String(driver.mobile_number || "").replace(/[\s().-]/g, "");

if (/^\d{10}$/.test(phone)) phone = `+1${phone}`;

if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
  return NextResponse.json(
    { error: "Invalid driver phone number." },
    { status: 400 }
  );
}
  

  const sid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;

  if (!sid || !authToken || !from) {
    return NextResponse.json({ error: "Twilio settings are missing." }, { status: 500 });
  }

  const loginUrl = "https://luelh49-ai-lumiqueue.vercel.app/driver-login";
  const name = String(driver.driver_name || "Driver");

  const message = `Hello ${name}, your LumiQueue driver registration is approved. Login here: ${loginUrl}`;

  const form = new URLSearchParams({
    To: phone,
    From: from,
    Body: message
  });

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
    {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${sid}:${authToken}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: form.toString()
    }
  );

  const result = await response.json();

  if (!response.ok) {
    return NextResponse.json({ error: result.message || "SMS failed." }, { status: 502 });
  }

  return NextResponse.json({ success: true });
}
