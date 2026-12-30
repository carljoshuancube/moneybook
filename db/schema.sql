-- Ncube Money Book: database schema for Neon (Data API + Neon Auth).
-- Every table has row-level security. auth.user_id() is the signed-in user.

-- ---------- people ----------
create table public.profiles(
  user_id text primary key default auth.user_id(),
  name text not null default '',
  photo text,                       -- small JPEG data URL, shown on the welcome screen
  phone text,
  tour_done boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.admins(user_id text primary key, email text, added_at timestamptz default now());

create function public.is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from public.admins where user_id = auth.user_id()) $$;

create function public.my_email() returns text language sql stable security definer set search_path=public as
$$ select email from neon_auth."user" where id::text = auth.user_id() and "emailVerified" $$;

-- Carl's verified Gmail becomes admin the first time he signs in. Admins can add more admins.
create function public.claim_admin() returns boolean language plpgsql security definer set search_path=public as $$
begin
  if public.is_admin() then return true; end if;
  if lower(coalesce(public.my_email(),'')) in ('carlncube@gmail.com') then
    insert into public.admins(user_id,email) values(auth.user_id(), public.my_email()) on conflict do nothing;
    return true;
  end if;
  return false;
end $$;

create function public.add_admin(p_email text) returns boolean language plpgsql security definer set search_path=public as $$
declare uid text;
begin
  if not public.is_admin() then raise exception 'Only admins can add admins'; end if;
  select id::text into uid from neon_auth."user" where lower(email)=lower(p_email) and "emailVerified";
  if uid is null then raise exception 'No verified account with that email'; end if;
  insert into public.admins(user_id,email) values(uid, lower(p_email)) on conflict do nothing;
  return true;
end $$;

-- ---------- money books (one per user, can be shared with a partner) ----------
create table public.books(
  id uuid primary key default gen_random_uuid(),
  owner text not null default auth.user_id(),
  name text not null default 'My money book',
  created_at timestamptz not null default now()
);
create table public.book_members(
  book_id uuid not null references public.books(id) on delete cascade,
  user_id text not null,
  role text not null default 'member',
  primary key(book_id,user_id)
);
create table public.items(
  book_id uuid not null references public.books(id) on delete cascade,
  col text not null,               -- accounts, tx, docs, recv, budgets, goals, meta
  id text not null,
  data jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  updated_by text default auth.user_id(),
  primary key(book_id,col,id)
);

create function public.in_book(b uuid) returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from public.book_members where book_id=b and user_id=auth.user_id()) $$;

-- Returns the books the caller can open; creates their own book on first use.
create function public.my_books() returns table(id uuid, name text, owner text, mine boolean) language plpgsql security definer set search_path=public as $$
#variable_conflict use_column
declare uid text := auth.user_id();
begin
  if uid is null then raise exception 'Sign in first'; end if;
  if not exists(select 1 from public.books where owner=uid) then
    with nb as (insert into public.books(owner,name) values(uid,'My money book') returning books.id)
    insert into public.book_members(book_id,user_id,role) select nb.id, uid, 'owner' from nb;
  end if;
  return query select b.id, b.name, b.owner, b.owner=uid from public.books b
    join public.book_members m on m.book_id=b.id and m.user_id=uid order by (b.owner=uid) desc, b.created_at;
end $$;

-- The owner of a book shares it with a partner's verified email.
create function public.share_book(p_book uuid, p_email text) returns text language plpgsql security definer set search_path=public as $$
declare uid text; nm text;
begin
  if not exists(select 1 from public.books where id=p_book and owner=auth.user_id()) then raise exception 'Only the owner can share this book'; end if;
  select id::text, name into uid, nm from neon_auth."user" where lower(email)=lower(p_email) and "emailVerified";
  if uid is null then raise exception 'That person needs to register and verify their email first'; end if;
  insert into public.book_members(book_id,user_id) values(p_book,uid) on conflict do nothing;
  return nm;
end $$;

create function public.unshare_book(p_book uuid, p_user text) returns void language sql security definer set search_path=public as
$$ delete from public.book_members where book_id=p_book and user_id=p_user and user_id<>auth.user_id()
   and exists(select 1 from public.books where id=p_book and owner=auth.user_id()) $$;

create function public.book_people(p_book uuid) returns table(user_id text, name text, email text, role text) language sql stable security definer set search_path=public as
$$ select m.user_id, u.name, u.email, m.role from public.book_members m join neon_auth."user" u on u.id::text=m.user_id
   where m.book_id=p_book and public.in_book(p_book) $$;

-- ---------- Backstage content: tips (articles) and deals ----------
create table public.cms(
  key text primary key,            -- tip--t1, deal--d3
  type text not null,              -- tip | deal
  data jsonb not null default '{}',
  deleted boolean not null default false,
  updated_at timestamptz default now(),
  updated_by text default auth.user_id()
);

-- ---------- loyalty points ----------
create table public.points(
  id bigserial primary key,
  user_id text not null default auth.user_id(),
  action text not null,
  pts int not null,
  at timestamptz not null default now()
);

-- Points are only ever written by this function, which applies the rules and daily caps.
create function public.earn(p_action text) returns int language plpgsql security definer set search_path=public as $$
declare uid text := auth.user_id(); pv int; pcap int; ponce boolean := false; n int;
begin
  if uid is null then return 0; end if;
  select r.v, r.cap, r.once into pv, pcap, ponce from (values
    ('register',100,1,true), ('tour',25,1,true), ('photo',20,1,true), ('daily',5,1,false),
    ('tx',2,15,false), ('doc',5,6,false), ('report',3,3,false), ('tip',2,5,false),
    ('budget',5,3,false), ('goal',5,3,false), ('calc',1,5,false), ('share',10,1,true)
  ) as r(a,v,cap,once) where r.a=p_action;
  if pv is null then return public.my_points(); end if;
  if ponce then select count(*) into n from public.points where user_id=uid and action=p_action;
  else select count(*) into n from public.points where user_id=uid and action=p_action and at >= date_trunc('day', now()); end if;
  if n < pcap then insert into public.points(user_id,action,pts) values(uid,p_action,pv); end if;
  return public.my_points();
end $$;

create function public.my_points() returns int language sql stable security definer set search_path=public as
$$ select coalesce(sum(pts),0)::int from public.points where user_id=auth.user_id() $$;

-- Admin overview for Backstage
create function public.admin_stats() returns json language plpgsql stable security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  return json_build_object(
    'users', (select count(*) from neon_auth."user"),
    'verified', (select count(*) from neon_auth."user" where "emailVerified"),
    'books', (select count(*) from public.books),
    'entries', (select count(*) from public.items where col='tx'),
    'points', (select coalesce(sum(pts),0) from public.points),
    'recent', (select coalesce(json_agg(r),'[]') from (select u.name, u.email, u."createdAt" as at from neon_auth."user" u order by u."createdAt" desc limit 12) r));
end $$;

-- ---------- row-level security ----------
alter table public.profiles enable row level security;
alter table public.admins enable row level security;
alter table public.books enable row level security;
alter table public.book_members enable row level security;
alter table public.items enable row level security;
alter table public.cms enable row level security;
alter table public.points enable row level security;

create policy profiles_own on public.profiles for all to authenticated using (user_id=auth.user_id()) with check (user_id=auth.user_id());
create policy admins_read on public.admins for select to authenticated using (user_id=auth.user_id());
create policy books_read on public.books for select to authenticated using (public.in_book(id));
create policy books_rename on public.books for update to authenticated using (owner=auth.user_id()) with check (owner=auth.user_id());
create policy members_read on public.book_members for select to authenticated using (public.in_book(book_id));
create policy items_all on public.items for all to authenticated using (public.in_book(book_id)) with check (public.in_book(book_id));
create policy cms_read on public.cms for select to authenticated using (true);
create policy cms_ins on public.cms for insert to authenticated with check (public.is_admin());
create policy cms_upd on public.cms for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy cms_del on public.cms for delete to authenticated using (public.is_admin());
create policy points_read on public.points for select to authenticated using (user_id=auth.user_id());

-- Points can't be written directly; admins and members tables only through functions.
revoke insert, update, delete on public.points from authenticated;
revoke insert, update, delete on public.admins from authenticated;
revoke insert, update, delete on public.book_members from authenticated;
revoke insert, delete on public.books from authenticated;
grant usage, select on sequence public.points_id_seq to authenticated;
grant execute on all functions in schema public to authenticated;

-- Functions only for signed-in members (they all rely on auth.user_id()).
revoke execute on all functions in schema public from public;
revoke execute on all functions in schema public from anonymous;
grant execute on all functions in schema public to authenticated;

-- ---------- couples: join requests ----------
-- join_requests table, send_join_request, respond_join_request, cancel_join_request,
-- leave_book and my_requests were added on 2026-12-30; see db/joint.sql.

-- ---------- personal items (0-100 list) ----------
create table if not exists public.personal_items(user_id text not null default auth.user_id(), col text not null, id text not null, data jsonb not null default '{}', updated_at timestamptz not null default now(), primary key(user_id,col,id));
alter table public.personal_items enable row level security;
-- policy personal_own: user_id = auth.user_id() for all operations
-- earn() also awards 'wish' (2 pts, 10 a day) and 'wishdone' (10 pts, 5 a day)

-- ---------- invites for people without an account ----------
-- pending_invites(from_user, email, kind, message, status): send_join_request() saves one when the email has no account
-- and returns 'invited:<email>'; claim_invites() (called at sign-in) turns them into join_requests.

-- ---------- terms and conditions ----------
alter table public.profiles add column if not exists terms_version text, add column if not exists terms_at timestamptz;

-- ---------- admin approval ----------
-- profiles.approved / declined / approved_at / approved_by. Members can't set these themselves:
-- insert/update on profiles are granted only on (user_id,name,photo,phone,tour_done,terms_version,terms_at).
-- is_approved() = admin or approved profile. in_book(), personal_items' policy and the RPCs
-- my_books, earn, send_join_request, respond_join_request, share_book, claim_invites check it.
-- Admin RPCs: pending_members(), set_approval(p_user, p_ok); my_approval() for the member.

-- ---------- inbox, CUBE AI news and push ----------
-- messages(book_id, sender, sender_name, body): joint-book chat, readable/writable by members of the book (in_book),
--   sender and sender_name are filled by the msg_fill() trigger.
-- announcements(title, body, created_by, pushed): CUBE AI news; approved members read, admins write.
-- push_subs(endpoint, user_id, p256dh, auth): each member's own Web Push subscriptions.
-- push_targets() / drop_push(text[]): admin-only, used by api/push.js with the admin's own token.

-- ---------- app use and ratings ----------
-- profiles.last_seen is set by heartbeat() every minute while a member has the app open.
-- rating_requests(question, active): the admin's "ask everyone to rate the app" (admins write, approved members read).
-- ratings(user_id, req, stars 1-5, comment): one per member per request ('general' when rated from the menu).
-- my_rating_prompt(): the newest active request this member hasn't answered.
-- rating_summary(): admin-only average, star spread, members online now / today / this week, and recent reviews.
