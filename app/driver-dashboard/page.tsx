"use client";

export default function DriverDashboard() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "#0b1220",
      color: "white",
      padding: 24
    }}>
      <h1>LumiQueue Driver Dashboard</h1>

      <section style={{
        background: "#172033",
        padding: 20,
        borderRadius: 14,
        marginTop: 20
      }}>
        <h2>Driver Registration</h2>
        <p>Check your registration with LumiQueue administration.</p>
        <p>Status: Awaiting verification</p>
      </section>

      <section style={{
        background: "#172033",
        padding: 20,
        borderRadius: 14,
        marginTop: 20
      }}>
        <h2>SAN eDispatch</h2>
        <p>Sign in securely using your own official SAN account.</p>
        <a href="https://san.gtcvms.com"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "#60a5fa" }}>
          Sign in to SAN eDispatch
        </a>
      </section>

      <section style={{
        background: "#172033",
        padding: 20,
        borderRadius: 14,
        marginTop: 20
      }}>
        <h2>V Holding Queue</h2>
        <p>Official queue position: Not connected</p>
        <p>Queue requests: Awaiting authorized integration</p>
        <a href="/taxi-monitor"
          style={{ color: "#60a5fa" }}>
          View V Holding Monitor
        </a>
      </section>

      <a href="/taxi-register"
        style={{ color: "#60a5fa", display: "block", marginTop: 25 }}>
        Back to Driver Registration
      </a>
    </main>
  );
}
