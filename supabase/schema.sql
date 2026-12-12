-- ShortlistCV Production SQL Schema (Supabase Postgres)

create table if not exists public.screenings (
  id uuid primary key default gen_random_uuid(),
  user_email text not null,
  file_name text not null,
  total_pages integer not null default 1,
  extracted_char_count integer not null default 0,
  job_description text not null,
  candidate_name text,
  email text,
  match_score integer not null check (match_score >= 0 and match_score <= 100),
  summary text not null,
  strengths jsonb not null default '[]'::jsonb,
  gaps jsonb not null default '[]'::jsonb,
  recommended_next_step text not null check (recommended_next_step in ('shortlist', 'interview', 'reject')),
  recruiter_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists screenings_user_email_created_at_idx
  on public.screenings (user_email, created_at desc);

create table if not exists public.credit_wallets (
  email text primary key,
  credits integer not null default 3 check (credits >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.paddle_transactions (
  transaction_id text primary key,
  event_id text not null,
  email text not null,
  credits_added integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.manual_payment_requests (
  id uuid primary key default gen_random_uuid(),
  user_email text not null,
  method text not null check (method in ('usdt_trc20', 'usdt_bep20', 'upi_merchant')),
  amount_label text not null,
  credits_requested integer not null check (credits_requested > 0),
  tx_reference text not null unique,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create index if not exists manual_payment_requests_user_idx
  on public.manual_payment_requests (user_email, created_at desc);

create or replace function public.add_screening_credits(
  p_email text,
  p_credits integer,
  p_transaction_id text,
  p_event_id text
)
returns integer
language plpgsql
security definer
as $$
declare
  v_new_balance integer;
begin
  if exists (
    select 1 from public.paddle_transactions where transaction_id = p_transaction_id
  ) then
    select credits into v_new_balance
    from public.credit_wallets
    where email = lower(trim(p_email));
    return coalesce(v_new_balance, 0);
  end if;

  insert into public.paddle_transactions (transaction_id, event_id, email, credits_added)
  values (p_transaction_id, p_event_id, lower(trim(p_email)), p_credits);

  insert into public.credit_wallets (email, credits, updated_at)
  values (lower(trim(p_email)), 3 + p_credits, now())
  on conflict (email) do update
    set credits = public.credit_wallets.credits + p_credits,
        updated_at = now()
  returning credits into v_new_balance;

  return v_new_balance;
end;
$$;

create or replace function public.consume_screening_credit(p_email text)
returns integer
language plpgsql
security definer
as $$
declare
  v_remaining integer;
begin
  insert into public.credit_wallets (email, credits, updated_at)
  values (lower(trim(p_email)), 3, now())
  on conflict (email) do nothing;

  update public.credit_wallets
  set credits = credits - 1,
      updated_at = now()
  where email = lower(trim(p_email))
    and credits > 0
  returning credits into v_remaining;

  if not found then
    return -1;
  end if;

  return v_remaining;
end;
$$;

create or replace function public.refund_screening_credit(p_email text)
returns integer
language plpgsql
security definer
as $$
declare
  v_updated integer;
begin
  update public.credit_wallets
  set credits = credits + 1,
      updated_at = now()
  where email = lower(trim(p_email))
  returning credits into v_updated;

  return coalesce(v_updated, 0);
end;
$$;

create or replace function public.approve_manual_payment(p_request_id uuid)
returns integer
language plpgsql
security definer
as $$
declare
  v_email text;
  v_credits integer;
  v_new_balance integer;
begin
  update public.manual_payment_requests
  set status = 'approved',
      reviewed_at = now()
  where id = p_request_id
    and status = 'pending'
  returning user_email, credits_requested into v_email, v_credits;

  if not found then
    return -1;
  end if;

  insert into public.credit_wallets (email, credits, updated_at)
  values (lower(trim(v_email)), 3 + v_credits, now())
  on conflict (email) do update
    set credits = public.credit_wallets.credits + v_credits,
        updated_at = now()
  returning credits into v_new_balance;

  return v_new_balance;
end;
$$;

-- Free-credit anti-abuse claims (12 Dec 2026): one device/IP should not
-- collect free credits repeatedly with different email addresses.
-- Only hashes are stored, never raw IP or device signals.
create table if not exists public.free_credit_claims (
  email text primary key,
  fingerprint_hash text,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index if not exists free_credit_claims_fingerprint_idx
  on public.free_credit_claims (fingerprint_hash);

create index if not exists free_credit_claims_ip_created_idx
  on public.free_credit_claims (ip_hash, created_at desc);
