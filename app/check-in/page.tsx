"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  return createClient(url, key);
}

export default function CheckInPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState("");
  const [locationId, setLocationId] = useState("");
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [ticket, setTicket] = useState<any>(null);

  useEffect(() => {
    async function loadLocations() {
      const db = getSupabase();

if (!db) {
  setNotice("Supabase is not configured.");
  return;
}

const { data, error } = await db
  .from("locations")
  .select("id, name")
  .eq("is_active", true)
  .order("name");

      if (error) {
        setNotice(error.message);
        return;
      }

      setLocations(data || []);

    const params = new URLSearchParams(window.location.search);
const qrLocationId = params.get("location");

if (
  qrLocationId &&
  data?.some((location) => location.id === qrLocationId)
) {
  setLocationId(qrLocationId);
} else if (data?.length === 1) {
  setLocationId(data[0].id);
}
    }

    loadLocations();
  }, []);

  async function handleCheckIn(e: any) {
    e.preventDefault();
    setLoading(true);
    setNotice("");
    setTicket(null);

    try {
      const db = getSupabase();

if (!db) {
  throw new Error("Supabase is not configured.");
}

const { data, error } = await db.rpc(
        "create_customer_ticket",
        {
          p_location_id: locationId,
          p_customer_name: name.trim(),
          p_customer_phone: phone.trim(),
          p_service_type: service.trim()
        }
      );

      if (error) throw error;

      const result = Array.isArray(data) ? data[0] : data;

      if (!result) {
        throw new Error("No ticket details returned.");
      }

      setTicket(result.ticket_number);
      setNotice("Successfully joined the queue!");

      setName("");
      setPhone("");
      setService("");

    } catch (error: any) {
      setNotice(error.message || "Check-in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f3f6f4",
      padding: "30px 16px",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{
        maxWidth: "480px",
        margin: "30px auto",
        padding: "28px",
        background: "white",
        borderRadius: "18px"
      }}>
        <h1 style={{ color: "#16834a", textAlign: "center" }}>
          LumiQueue
        </h1>

        <h2 style={{ textAlign: "center" }}>
          Customer Check-In
        </h2>

        <p style={{ textAlign: "center", color: "#666" }}>
          Welcome! Enter your information to join the queue.
        </p>

        <form onSubmit={handleCheckIn}>
          <label>Full Name</label>
          <input
            required
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Enter your full name"
            style={inputStyle}
          />

          <label>Phone Number</label>
          <input
            required
            type="tel"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="Enter your phone number"
            style={inputStyle}
          />

          <label>Service Needed</label>
          <input
            required
            value={service}
            onChange={e => setService(e.target.value)}
            placeholder="Enter service"
            style={inputStyle}
          />

          <label>Location</label>
          <select
            required
            value={locationId}
            onChange={e => setLocationId(e.target.value)}
            style={inputStyle}
          >
            <option value="">Select a location</option>
            {locations.map(location => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={loading || locations.length === 0}
            style={{
              width: "100%",
              padding: "15px",
              marginTop: "20px",
              background: "#142d43",
              color: "white",
              border: "none",
              borderRadius: "10px",
              fontSize: "16px"
            }}
          >
            {loading ? "Submitting..." : "Join the Queue"}
          </button>
        </form>

        {notice && <p role="status">{notice}</p>}

        {ticket !== null && (
          <div style={{
            textAlign: "center",
            padding: "20px",
            background: "#eef7f2",
            marginTop: "20px",
            borderRadius: "12px"
          }}>
            <h2>Your Ticket Number</h2>
            <h1 style={{ color: "#16834a" }}>{ticket}</h1>
            <p>Please wait for your number to be called.</p>
            <a
  href="/track"
  style={{
    display: "inline-block",
    marginTop: "18px",
    padding: "12px 20px",
    background: "#142d43",
    color: "white",
    borderRadius: "8px",
    textDecoration: "none",
    fontWeight: "bold"
  }}
>
  Track Your Ticket Status
</a>
          </div>
        )}

        <p style={{ textAlign: "center", color: "#888" }}>
          Powered by LumiQueue
        </p>
      </div>
    </main>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box" as const,
  padding: "13px",
  marginTop: "8px",
  marginBottom: "18px",
  border: "1px solid #ddd",
  borderRadius: "8px",
  fontSize: "16px"
};
