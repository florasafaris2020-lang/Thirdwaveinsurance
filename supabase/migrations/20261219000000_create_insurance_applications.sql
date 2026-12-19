-- Private storage for motor insurance applications.
-- Only the backend Edge Function (service role) can read or write these records.
-- Do not add public read policies to the table or the storage bucket.

create extension if not exists pgcrypto;

create table if not exists public.insurance_applications (
  id uuid primary key default gen_random_uuid(),
  application_id text not null unique,
  reference text not null unique,
  created_at timestamptz not null default now(),
  quote_details jsonb not null default '{}'::jsonb,
  applicant_fields jsonb not null default '{}'::jsonb,
  files jsonb not null default '[]'::jsonb,
  notification_status text not null default 'pending'
    check (notification_status in ('pending', 'sent', 'failed')),
  notification_error text
);

alter table public.insurance_applications enable row level security;
revoke all on table public.insurance_applications from anon, authenticated;
grant select, insert, update, delete on table public.insurance_applications to service_role;

create index if not exists insurance_applications_created_at_idx
  on public.insurance_applications (created_at desc);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'insurance-documents',
  'insurance-documents',
  false,
  5242880,
  array['application/pdf', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
