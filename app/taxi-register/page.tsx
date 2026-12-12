"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@supabase/supabase-js";

export default function TaxiRegisterPage() {
  const [name, setName] = useState("");
  const [cabNumber, setCabNumber] = useState("");
  const [position, setPosition] = useState("110");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNotice("");

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      setNotice("Registration is not configured yet. Please try again later.");
      return;
    }

    setLoading(true);

    const supabase = createClient(url, key);

    const { error } = await supabase
      .from("taxi_drivers")
      .insert({
        driver_name: name.trim(),
        cab_number: cabNumber.trim(),
        preferred_position: Number(position),
        mobile_number: mobile.trim(),
        email: email.trim() || null
      });

    setLoading(false);

    if (error) {
      setNotice(
        error.code === "23505"
          ? "This cab number is already registered."
          : "Registration could not be saved. Please try again."
      );
      return;
    }

    setNotice("Registration received successfully!");
    setName("");
    setCabNumber("");
    setPosition("110");
    setMobile("");
    setEmail("");
  }

  const field: React.CSSProperties = {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: 14,
    marginTop: 8,
    marginBottom: 18,
    border: "1px solid #cbd5e1",
    borderRadius: 10,
    fontSize: 16,
    background: "#fff",
    color: "#10243a"
  };

  return (
    <main style={{
      minHeight: "100vh",
      background: "#0b1220",
      padding: "28px 16px",
      fontFamily: "Arial, sans-serif",
      color: "#e5e7eb"
    }}>
      <div style={{ maxWidth: 620, margin: "auto" }}>
        <header style={{ textAlign: "center", marginBottom: 24 }}>
          <p style={{ color: "#38bdf8", fontWeight: 700 }}>
            LUMIQUEUE TAXI
          </p>
          <h1>SAN Airport Driver Registration</h1>
          <p style={{ color: "#aab6c5" }}>
            Register for SAN V Holding queue monitoring.
          </p>
        </header>

        <section style={{
          background: "#172033",
          border: "1px solid #334155",
          borderRadius: 18,
          padding: 22
        }}>
          <form onSubmit={handleSubmit}>
            <label htmlFor="name">Your name</label>
            <input
              id="name"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Enter your full name"
              style={field}
            />

            <label htmlFor="cab">Cab number</label>
            <input
              id="cab"
              required
              value={cabNumber}
              onChange={e => setCabNumber(e.target.value)}
              placeholder="e.g. 0274"
              style={field}
            />

            <label htmlFor="position">Preferred place in line</label>
            <select
              id="position"
              value={position}
              onChange={e => setPosition(e.target.value)}
              style={field}
            >
              {["70", "90", "110", "130", "150"].map(n => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>

            <h3>CONTACT</h3>
            <label htmlFor="mobile">Mobile number</label>
            <input
              id="mobile"
              required
              type="tel"
              value={mobile}
              onChange={e => setMobile(e.target.value)}
              placeholder="Your mobile number"
              style={field}
            />

            <label htmlFor="email">Email for receipts (optional)</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={field}
            />
<h3>eDispatch sign-in</h3>

<label>eDispatch Username</label>
<div style={{
  ...field,
  color: "#777",
  background: "#ffffff"
}}>
  Enter username on SAN website
</div>

<label>eDispatch Password</label>
<div style={{
  ...field,
  color: "#777",
  background: "#ffffff"
}}>
  Enter password on SAN website
</div>
<a
  href="https://san.gtcvms.com"
  target="_blank"
  rel="noopener noreferrer"
  style={{
    display: "block",
    width: "100%",
    padding: 15,
    marginTop: 12,
    marginBottom: 16,
    background: "#2563eb",
    color: "#ffffff",
    textAlign: "center",
    borderRadius: 10,
    fontWeight: 700,
    textDecoration: "none",
    boxSizing: "border-box"
  }}
>
  Sign in to SAN eDispatch
</a>
            
            <h3>SAN eDispatch connection</h3>
            <p style={{ lineHeight: 1.6, color: "#cbd5e1" }}>
              Queue monitoring will be connected separately through an
              approved integration. Never enter your eDispatch password here.
            </p>
            

<a
  href="https://san.gtcvms.com"
  target="_blank"
  rel="noopener noreferrer"
  style={{
    display: "block",
    width: "100%",
    padding: 15,
    marginBottom: 16,
    background: "#2563eb",
    color: "#ffffff",
    textAlign: "center",
    borderRadius: 10,
    fontWeight: 700,
    textDecoration: "none",
    boxSizing: "border-box"
  }}
>
  Connect eDispatch
</a>

            <p style={{ textAlign: "center", marginTop: 12, color: "#555" }}>
  After signing in to eDispatch, return to this LumiQueue tab to continue.
</p>
            <p style={{
              background: "#332b18",
              color: "#facc15",
              padding: 12,
              borderRadius: 10,
              fontSize: 13,
              lineHeight: 1.5
            }}>
              Registration saves your driver information. It does not
              automatically join or change your official airport queue.
            </p>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: 15,
                background: "#0ea5e9",
                color: "#082f49",
                border: 0,
                borderRadius: 10,
                fontSize: 17,
                fontWeight: 700
              }}
            >
              {loading ? "Submitting..." : "Register Driver"}
            </button>
          </form>

          {notice && (
            <p role="status" style={{ marginTop: 18, lineHeight: 1.5 }}>
              {notice}
            </p>
          )}
        </section>

        <p style={{ textAlign: "center", marginTop: 20 }}>
          <a href="/taxi-monitor" style={{ color: "#7dd3fc" }}>
            View SAN V Holding Monitor
          </a>
        </p>
      </div>
    </main>
  );
}
