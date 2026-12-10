"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

let supabaseClient: ReturnType<typeof createClient> | null = null;

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  if (!supabaseClient) {
    supabaseClient = createClient(url, key);
  }

  return supabaseClient;
}

type Ticket = {
  ticket_number: string;
  status: string;
  service_type: string;
  created_at: string;
};

export default function QueueDisplay() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [waitingTickets, setWaitingTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadQueue() { 
    const supabase = getSupabase();

if (!supabase) {
  setLoading(false);
  return;
}
    const { data, error } = await supabase.rpc(
      "get_public_queue_display"
    );

    if (!error) {
  const allTickets = data || [];

  setTickets(allTickets);

const { data: waitingData, error: waitingError } =
  await supabase.rpc("get_public_waiting_queue");

console.log("WAITING DATA:", waitingData);
console.log("WAITING ERROR:", waitingError);

if (!waitingError) {
  setWaitingTickets(waitingData || []);
  }
    
  setLoading(false);
  }
  }
  useEffect(() => {
    loadQueue();
    

    const interval = setInterval(loadQueue, 5000);

    return () => clearInterval(interval);
  }, []);

  const current = tickets[0];

  return (
    <main style={{
      minHeight: "100vh",
      background: "#102b3d",
      color: "white",
      fontFamily: "Arial, sans-serif",
      textAlign: "center",
      padding: "35px 15px"
    }}>
      <h1 style={{
        color: "#36c18a",
        fontSize: "48px",
        marginBottom: "10px"
      }}>
        LumiQueue
      </h1>

      <h2 style={{ fontSize: "30px" }}>
        Customer Queue Display
      </h2>

      <p style={{ color: "#cbd5e1" }}>
        Please watch the screen for your ticket number.
      </p>

      {loading ? (
        <h2>Loading queue...</h2>
      ) : current ? (
        <section style={{
          background: "white",
          color: "#102b3d",
          borderRadius: "20px",
          padding: "35px 15px",
          maxWidth: "650px",
          margin: "35px auto"
        }}>
          <h2>NOW CALLING</h2>

          <div style={{
            fontSize: "100px",
            fontWeight: "bold",
            color: "#16834a"
          }}>
            {current.ticket_number}
          </div>

          <h2>
            {current.status === "serving"
              ? "Currently Being Served"
              : "Please Come Forward"}
          </h2>

          <p style={{ fontSize: "24px" }}>
            Service: {current.service_type}
          </p>
        </section>
      ) : (
        <section style={{
          background: "white",
          color: "#102b3d",
          borderRadius: "20px",
          padding: "45px 15px",
          maxWidth: "650px",
          margin: "35px auto"
        }}>
          <h2>No customers are being called.</h2>
          <p>Please wait for your number.</p>
        </section>
      )}

      <p style={{ color: "#cbd5e1" }}>
        Screen updates automatically every 5 seconds.
      </p>
<section style={{
  background: "white",
  color: "#102b3d",
  borderRadius: "15px",
  padding: "25px",
  maxWidth: "650px",
  margin: "30px auto"
}}>
  <h2>Waiting Customers</h2>

  {waitingTickets.length === 0 ? (
    <p>No customers waiting.</p>
  ) : (
    waitingTickets.map((ticket) => (
      <div key={ticket.ticket_number} style={{
        padding: "12px",
        borderBottom: "1px solid #ddd",
        fontSize: "24px",
        fontWeight: "bold"
      }}>
        Ticket {ticket.ticket_number} — {ticket.service_type}
      </div>
    ))
  )}
</section>
      <p style={{ marginTop: "50px" }}>
        Powered by LumiQueue
      </p>
    </main>
  );
}
