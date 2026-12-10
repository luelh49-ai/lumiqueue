"use client";

import { useState } from "react";

export default function TaxiRegisterPage() {
  const [name, setName] = useState("");
  const [cabNumber, setCabNumber] = useState("");
  const [position, setPosition] = useState("110");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNotice(
      "Preview complete. Your information has not been saved yet. Secure registration will be connected next."
    );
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

            <h3>SAN eDispatch connection</h3>
            <p style={{ lineHeight: 1.6, color: "#cbd5e1" }}>
              LumiQueue will display your SAN queue status through an approved connection when available.
              Never enter your eDispatch password here.
            </p>

            <p style={{
              background: "#332b18",
              color: "#facc15",
              padding: 12,
              borderRadius: 10,
              fontSize: 13,
              lineHeight: 1.5
            }}>
              Preview only. This form does not save information or change your official airport queue.
            </p>

            <button
              type="submit"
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
              Preview Registration
            </button>
          </form>

          {notice && <p role="status">{notice}</p>}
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
