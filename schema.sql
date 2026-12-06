-- LumiQueue starter schema.
-- Apply in Supabase SQL Editor. This starter intentionally does not enable public admin writes.
create extension if not exists pgcrypto;

create table if not exists public.queue_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number bigint not null unique,
  driver_name text not null check (char_length(driver_name) between 1 and 80),
  status text not null default 'waiting'
    check (status in ('waiting','called','skipped','completed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.queue_tickets enable row level security;

-- IMPORTANT: This starter is not production-secure yet.
-- Do not enable anonymous insert/update policies for a public queue.
-- Before launch, add authenticated driver/admin roles and narrowly scoped policies,
-- and move ticket-number allocation into a database function to avoid race conditions.

-- Enable Realtime for queue changes from the Supabase dashboard:
-- Database -> Publications -> supabase_realtime -> add queue_tickets.
