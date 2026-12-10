"use client";

import { useState } from "react";

export default function TaxiMonitorPage() {
  const [position, setPosition] = useState("90");

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f1f5f9",
      padding: "24px 16px",
      fontFamily: "Arial, sans-serif",
      color: "#10243a"
    }}>
      <div style={{ maxWidth: 700, margin: "auto" }}>
        <header style={{
          background: "#0d2745",
          color: "white",
          padding: 24,
          borderRadius: 18
        }}>
          <h1 style={{ margin: 0 }}>LumiQueue Taxi</h1>
          <p style={{ color: "#f5bb28" }}>
            SAN Airport Driver Queue
          </p>
          <h2>V Holding Monitor</h2>
        </header>

        <section style={{
          background: "white",
          padding: 20,
          marginTop: 18,
          borderRadius: 14
        }}>
          <h3>Queue Monitoring Status</h3>
          <p style={{ color: "#b7791f" }}>
            ● Data source not connected
          </p>
          <p>
            Waiting for an authorized V Holding
            queue information source.
          </p>
        </section>

        <section style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          marginTop: 14
        }}>
          {[
            "Holding vehicles",
            "Last dispatch",
            "Queue activity",
            "Last updated"
          ].map(item => (
            <div key={item} style={{
              background: "white",
              padding: 18,
              borderRadius: 12
            }}>
              <strong>{item}</strong>
              <h2>—</h2>
              <small>Awaiting live data</small>
            </div>
          ))}
        </section>

        <section style={{
          background: "white",
          padding: 20,
          marginTop: 16,
          borderRadius: 14
        }}>
          <h3>Preferred Taxi Position</h3>
          <p>Select your preferred position.</p>

          <select
            value={position}
            onChange={e => setPosition(e.target.value)}
            style={{
              width: "100%",
              padding: 14,
              borderRadius: 8,
              fontSize: 17
            }}
          >
            {["70", "90", "110", "130", "150"].map(n => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>

          <p style={{ color: "#64748b" }}>
            Selected position: {position}
          </p>

          <p style={{
            background: "#fff4d6",
            padding: 12,
            borderRadius: 8,
            fontSize: 13
          }}>
            Preview only. No official airport queue
            entry has been submitted.
          </p>
        </section>

        <footer style={{
          textAlign: "center",
          padding: 25,
          color: "#64748b"
        }}>
          LumiQueue Taxi | San Diego Airport
        </footer>
      </div>
    </main>
  );
}
