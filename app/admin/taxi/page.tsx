
"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

type Driver = {
  id: string;
  driver_name: string;
  cab_number: string;
  preferred_position: number;
  mobile_number: string;
  email: string | null;
  queue_status: string;
};
type QueueEntry = {
  id: string;
  driver_id: string;
  queue_position: number;
  status: string;
  joined_at: string;
};

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function AdminTaxiPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [queueEntries, setQueueEntries] = useState<QueueEntry[]>([]);
  const [notice, setNotice] = useState("Please sign in as an administrator.");
  const [loading, setLoading] = useState(false);

  const loadDrivers = useCallback(async () => {
    const { data, error } = await supabase
      .from("taxi_drivers")
      .select("id, driver_name, cab_number, preferred_position, mobile_number, email, queue_status")
      .order("created_at", { ascending: false });

    if (error) {
      setNotice("Could not load drivers. Check administrator permissions.");
      return;
    }

    setDrivers(data || []);
    setNotice("Driver registrations loaded.");
  }, []);
const loadQueue = useCallback(async () => {
  const { data, error } = await supabase
    .from("taxi_queue_entries")
    .select("id, driver_id, queue_position, status, joined_at")
    .in("status", ["waiting", "called", "in_trip"])
    .order("queue_position", { ascending: true });

  if (error) {
    setNotice("Could not load taxi queue.");
    return;
  }

  setQueueEntries(data || []);
}, []);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setSignedIn(true);
        loadDrivers();
        loadQueue();
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSignedIn(!!session);
        if (session) {
          loadDrivers();
          loadQueue();
        }
        else {
          setDrivers([]);
          setQueueEntries([]);
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, [loadDrivers, loadQueue]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    setLoading(false);

    if (error) {
      setNotice("Sign-in failed. Check your administrator login.");
    } else {
      setPassword("");
      setNotice("Signed in. Loading drivers...");
    }
  }

  async function updateDriver(id: string, status: string) {
    setLoading(true);

    const { error } = await supabase
      .from("taxi_drivers")
      .update({
        queue_status: status,
        updated_at: new Date().toISOString()
      })
      .eq("id", id);

    setLoading(false);

    if (error) {
      setNotice("Could not update driver. Check administrator permissions.");
      return;
    }

    setNotice("Driver status updated.");
    await loadDrivers();
  }
async function updateQueueEntry(id: string, status: string) {
  setLoading(true);
  setNotice("");

  const updates: {
    status: string;
    updated_at: string;
    called_at?: string;
    completed_at?: string;
  } = {
    status,
    updated_at: new Date().toISOString()
  };

  if (status === "called") {
    updates.called_at = new Date().toISOString();
  }

  if (status === "completed") {
    updates.completed_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("taxi_queue_entries")
    .update(updates)
    .eq("id", id)
    .select("id, status");

  setLoading(false);

  if (error) {
    setNotice("Queue update failed: " + error.message);
    return;
  }

  if (!data || data.length === 0) {
    setNotice("No queue row was updated. Check administrator permissions.");
    return;
  }

  setNotice("Driver queue status updated to " + status + ".");
  await loadQueue();
}
  async function signOut() {
    await supabase.auth.signOut();
    setDrivers([]);
    setNotice("You are signed out.");
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#0b1220",
      color: "#fff",
      padding: 20,
      fontFamily: "Arial"
    }}>
      <h1>LumiQueue Taxi Administration</h1>
      <h2>SAN Airport Drivers</h2>
      {notice && <p>{notice}</p>}

      {!signedIn ? (
        <form onSubmit={signIn} style={{
          maxWidth: 450,
          background: "#172033",
          padding: 20,
          borderRadius: 12
        }}>
          <h3>Administrator Login</h3>

          <input
            type="email"
            placeholder="Administrator email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={fieldStyle}
          />

          <input
            type="password"
            placeholder="Administrator password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            style={fieldStyle}
          />

          <button disabled={loading} style={buttonStyle}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      ) : (
        <>
          <p>{drivers.length} registered driver(s)</p>

          <button onClick={loadDrivers} style={buttonStyle}>
            Refresh Drivers
          </button>

          <button onClick={signOut} style={buttonStyle}>
            Sign Out
          </button>

          {drivers.map(driver => (
            <section key={driver.id} style={{
              background: "#172033",
              padding: 16,
              marginTop: 14,
              borderRadius: 12
            }}>
              <h3>{driver.driver_name}</h3>
              <p>Cab number: {driver.cab_number}</p>
              <p>Preferred position: {driver.preferred_position}</p>
              <p>Mobile: {driver.mobile_number}</p>
              <p>Email: {driver.email || "Not provided"}</p>
              <p>Status: {driver.queue_status}</p>

              {driver.queue_status === "pending" && (
  <div style={{ marginTop: 15 }}>
    <button
      type="button"
      disabled={loading}
      onClick={() => updateDriver(driver.id, "approved")}
      style={buttonStyle}
    >
      Approve Driver
    </button>

    <button
      type="button"
      disabled={loading}
      onClick={() => updateDriver(driver.id, "rejected")}
      style={buttonStyle}
    >
      Reject Driver
    </button>
  </div>
                )}
            </section>    
            ))}
    <section
      style={{
        background: "#172033",
        padding: 16,
        marginTop: 20,
        borderRadius: 12
      }}
    >
      <h2>LumiQueue Taxi Line</h2>

      {queueEntries.map(entry => {
        const driver = drivers.find(d => d.id === entry.driver_id);

        return (
          <div
            key={entry.id}
            style={{
              padding: 12,
              marginTop: 10,
              background: "#0b1220",
              borderRadius: 8
            }}
          >
            <h3>{driver?.driver_name || "Driver"}</h3>
            <p>Cab: {driver?.cab_number || "Unknown"}</p>
            <p>Queue position: {entry.queue_position}</p>
            <p>Status: {entry.status}</p>
            {entry.status === "waiting" && (
  <button
    type="button"
    disabled={loading}
    onClick={() => updateQueueEntry(entry.id, "called")}
    style={buttonStyle}
  >
    Call Driver
  </button>
)}

{entry.status === "called" && (
  <button
    type="button"
    disabled={loading}
    onClick={() => updateQueueEntry(entry.id, "in_trip")}
    style={buttonStyle}
  >
    Start Trip
  </button>
)}

{entry.status === "in_trip" && (
  <button
    type="button"
    disabled={loading}
    onClick={() => updateQueueEntry(entry.id, "completed")}
    style={buttonStyle}
  >
    Complete Trip
  </button>
)}
          </div>
        );
      })}
    </section>
      </>
    )}

    </main>
  );
}
      

const fieldStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box" as const,
  padding: 12,
  marginBottom: 14,
  borderRadius: 8
};

const buttonStyle = {
  padding: 12,
  margin: 5,
  borderRadius: 8,
  background: "#0ea5e9",
  color: "#082f49",
  fontWeight: "bold" as const
};
