-- Sri Vinayaga Textiles — Contact Enquiries Table
-- Run this in Supabase SQL Editor (or via `supabase db push`).

create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  phone text not null check (char_length(regexp_replace(phone, '\D', '', 'g')) >= 10),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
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
  message text not null check (char_length(trim(message)) >= 10),
  status text not null default 'new' check (status in ('new', 'in_progress', 'resolved')),
  created_at timestamptz not null default now()
);

alter table public.contact_enquiries enable row level security;

-- Strictly lock down direct public reads/writes.
-- The Edge Function inserts using SUPABASE_SERVICE_ROLE_KEY server-side.
revoke all on public.contact_enquiries from anon, authenticated;
grant insert, select, update on public.contact_enquiries to service_role;

create index if not exists contact_enquiries_created_at_idx
  on public.contact_enquiries (created_at desc);
