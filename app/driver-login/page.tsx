"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";

export default function DriverLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    const { data: driver, error: driverError } = await supabase
      .from("taxi_drivers")
      .select("id, queue_status")
      .eq("auth_user_id", data.user.id)
      .maybeSingle();

    if (driverError || !driver || driver.queue_status !== "approved") {
      await supabase.auth.signOut();
      setMessage("Your driver account is not approved or linked yet. Please contact the administrator.");
      setLoading(false);
      return;
    }

    router.push("/driver-dashboard");
  }

  return (
    <main style={{ maxWidth: 420, margin: "60px auto", padding: 24 }}>
      <h1>LumiQueue Driver Login</h1>
      <p>Sign in to access your taxi dashboard.</p>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ width: "100%", padding: 14, marginBottom: 15 }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ width: "100%", padding: 14, marginBottom: 15 }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: 15,
            background: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: 8,
            fontSize: 17,
          }}
        >
          {loading ? "Signing in..." : "Driver Login"}
        </button>
      </form>

      {message && <p style={{ color: "red" }}>{message}</p>}
    </main>
  );
}
