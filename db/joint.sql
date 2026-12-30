-- Joint books for couples: a member invites a partner into their book, or asks to join the partner's book.
-- The other person accepts or declines from their own dashboard. Only functions can change requests or members.
create table public.join_requests(
  id uuid primary key default gen_random_uuid(),
  from_user text not null default auth.user_id(),
  to_user text not null,
  book_id uuid not null references public.books(id) on delete cascade,
  kind text not null check (kind in ('invite','join')),
  status text not null default 'pending' check (status in ('pending','accepted','declined','cancelled')),
  message text,
  created_at timestamptz not null default now(),
  responded_at timestamptz
);
alter table public.join_requests enable row level security;
create policy jr_read on public.join_requests for select to authenticated using (from_user=auth.user_id() or to_user=auth.user_id());
revoke insert, update, delete on public.join_requests from authenticated;
-- Functions send_join_request(email, kind, message), respond_join_request(id, accept),
-- cancel_join_request(id), leave_book(book) and my_requests() are security definer;
-- see the Neon project for their current definitions.
