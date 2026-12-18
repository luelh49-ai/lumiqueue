"use client";

import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

export default function DriverDashboard() {
  const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
  const [driver, setDriver] = useState<any>(null);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [queuePosition, setQueuePosition] = useState<number | null>(null);
const [queueNotice, setQueueNotice] = useState("");
const [joiningQueue, setJoiningQueue] = useState(false);

  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setNotice("");

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(url, key);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      setNotice(error?.message || "Sign-in failed.");
      setLoading(false);
      return;
    }

    const { data: record, error: lookupError } = await supabase
      .from("taxi_drivers")
      .select("driver_name, cab_number, preferred_position, queue_status")
      .eq("auth_user_id", data.user.id)
      .eq("queue_status", "approved")
      .maybeSingle();

    if (lookupError) {
      setNotice("Could not load your registration. Please contact the administrator.");
      setLoading(false);
      return;
    }

    if (!record) {
      setNotice("No driver registration was found for this email.");
      setLoading(false);
      return;
    }

    setDriver(record);
    setLoading(false);
  }

  async function signOut() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(url, key);
    await supabase.auth.signOut();
    setDriver(null);
    setPassword("");
    setNotice("");
  }

async function joinTaxiQueue() {
  setJoiningQueue(true);
  setQueueNotice("");

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const supabase = createClient(url, key);

  const { data, error } = await supabase.rpc("taxi_join_queue");

  if (error) {
    setQueueNotice(error.message);
  } else {
    setQueuePosition(data.queue_position);
    setQueueNotice("Successfully joined the LumiQueue taxi line!");
  }

  setJoiningQueue(false);
}

  return (
    <main style={{
      minHeight: "100vh",
      background: "#0b1220",
      color: "white",
      padding: 24,
      fontFamily: "Arial, sans-serif"
    }}>
      <h1>LumiQueue Driver Dashboard</h1>

      {!driver ? (
        <section style={{
          background: "#172033",
          padding: 20,
          borderRadius: 14,
          maxWidth: 500
        }}>
          <h2>Driver Sign In</h2>
          <form onSubmit={signIn}>
            <label>Email address</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              style={{ display: "block", width: "100%", padding: 14, margin: "8px 0 18px", boxSizing: "border-box" }}
            />

            <label>LumiQueue password</label>
            <input
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              style={{ display: "block", width: "100%", padding: 14, margin: "8px 0 18px", boxSizing: "border-box" }}
            />

            <button disabled={loading} type="submit" style={{ padding: 14, width: "100%" }}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
          {notice && <p>{notice}</p>}
        </section>
      ) : (
        <section style={{
          background: "#172033",
          padding: 20,
          borderRadius: 14,
          maxWidth: 500
        }}>
          <h2>Welcome, {driver.driver_name}</h2>
          <p>Cab number: {driver.cab_number}</p>
          <p>Preferred position: {driver.preferred_position}</p>
          <h3>Driver Account: Active</h3>
<p>Your LumiQueue driver account is ready to use.</p>

          <h2>LumiQueue Taxi Line</h2>

<button
  onClick={joinTaxiQueue}
  disabled={joiningQueue}
  style={{
    display: "block",
    width: "100%",
    padding: 16,
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: 10,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20
  }}
>
  {joiningQueue ? "Joining..." : "Join Taxi Queue"}
</button>

{queuePosition !== null && (
  <p>Your queue position: {queuePosition}</p>
)}

{queueNotice && <p>{queueNotice}</p>}

          <h2>SAN eDispatch</h2>
          <p>Use your own official SAN account. Enter your SAN password only on the official SAN website.</p>
          <a href="https://san.gtcvms.com" target="_blank" rel="noopener noreferrer">
            Sign in to SAN eDispatch
          </a>

          <p>Official queue position: Not connected</p>
          <p>Queue requests: Awaiting authorized integration</p>

          <button onClick={signOut} style={{ display: "block", marginTop: 24, padding: 12 }}>
            Sign Out
          </button>
        </section>
      )}

      <p style={{ marginTop: 24 }}>
        <a href="/taxi-register">Back to Driver Registration</a>
      </p>
    </main>
  );
}
