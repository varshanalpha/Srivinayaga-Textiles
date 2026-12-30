-- Sri Vinayaga Textiles — Contact Enquiries Migration
-- Safe to run in Supabase Dashboard -> SQL Editor (or `supabase db push`).

create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  phone text not null check (char_length(trim(phone)) between 10 and 20),
  email text not null check (
    char_length(trim(email)) <= 254
    and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  ),
  enquiry_type text not null check (
    enquiry_type in (
      'Saree Enquiry',
      'Order Enquiry',
      'Product Availability',
      'Customization',
      'Shipping & Delivery',
      'Other'
    )
  ),
  message text not null check (char_length(trim(message)) between 10 and 3000),
  status text not null default 'pending' check (
    status in ('pending', 'in_progress', 'resolved', 'archived')
  ),
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.contact_enquiries enable row level security;

-- Lock down direct public/anonymous reads and writes.
-- Inserts are performed securely by the `send-contact-enquiry` Edge Function using SUPABASE_SERVICE_ROLE_KEY.
revoke all on public.contact_enquiries from anon, authenticated;
grant select, insert, update on public.contact_enquiries to service_role;

-- Optional: Allow ONLY authorized admin accounts (app_metadata.role = 'admin') to read/update enquiries
drop policy if exists "Admins can view contact enquiries" on public.contact_enquiries;
create policy "Admins can view contact enquiries"
  on public.contact_enquiries
  for select
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update contact enquiries" on public.contact_enquiries;
create policy "Admins can update contact enquiries"
  on public.contact_enquiries
  for update
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

grant select, update on public.contact_enquiries to authenticated;

-- Helpful indexes for admin inbox sorting & per-email rate limiting
create index if not exists contact_enquiries_created_at_idx
  on public.contact_enquiries (created_at desc);

create index if not exists contact_enquiries_email_created_idx
  on public.contact_enquiries (email, created_at desc);
