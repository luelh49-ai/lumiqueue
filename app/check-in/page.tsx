
"use client";

import { useState } from "react";

export default function CheckInPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState("");
  const [location, setLocation] = useState("");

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
        borderRadius: "18px",
        boxShadow: "0 4px 20px #00000010"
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

        <form onSubmit={(e) => e.preventDefault()}>
          <label>Full Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
            style={inputStyle}
          />

          <label>Phone Number</label>
          <input
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter your phone number"
            style={inputStyle}
          />

          <label>Service Needed</label>
          <input
            required
            value={service}
            onChange={(e) => setService(e.target.value)}
            placeholder="Enter service"
            style={inputStyle}
          />

          <label>Location</label>
          <input
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Enter location"
            style={inputStyle}
          />

          <button
            type="button"
            disabled
            style={{
              width: "100%",
              padding: "15px",
              marginTop: "20px",
              background: "#999",
              color: "white",
              border: "none",
              borderRadius: "10px",
              fontSize: "16px"
            }}
          >
            Check-In Coming Soon
          </button>
        </form>

        <p style={{
          textAlign: "center",
          color: "#888",
          fontSize: "12px",
          marginTop: "18px"
        }}>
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
