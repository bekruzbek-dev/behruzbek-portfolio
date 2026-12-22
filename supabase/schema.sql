-- BEHRUZBEK PORTFOLIO — Supabase schema
-- Run this entire file in Supabase Dashboard → SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null default 'Web application',
  description text not null,
  image_url text,
  tech_stack text[] not null default '{}',
  github_url text,
  live_url text,
  featured boolean not null default false,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'replied', 'archived')),
  created_at timestamptz not null default now()
);

create index if not exists projects_public_order_idx on public.projects (published, sort_order);
create index if not exists messages_created_at_idx on public.messages (created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at before update on public.projects
for each row execute function public.set_updated_at();

-- Automatically create a normal profile for every new auth user.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_portfolio_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.messages enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles
for select to authenticated using (id = (select auth.uid()) or public.is_portfolio_admin());

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects" on public.projects
for select to anon, authenticated using (published = true or public.is_portfolio_admin());

drop policy if exists "Admins can insert projects" on public.projects;
create policy "Admins can insert projects" on public.projects
for insert to authenticated with check (public.is_portfolio_admin());

drop policy if exists "Admins can update projects" on public.projects;
create policy "Admins can update projects" on public.projects
for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admins can delete projects" on public.projects;
create policy "Admins can delete projects" on public.projects
for delete to authenticated using (public.is_portfolio_admin());

drop policy if exists "Anyone can send contact messages" on public.messages;
create policy "Anyone can send contact messages" on public.messages
for insert to anon, authenticated with check (
  length(trim(name)) between 1 and 100
  and length(trim(email)) between 3 and 254
  and length(trim(message)) between 1 and 5000
);

drop policy if exists "Admins can read messages" on public.messages;
create policy "Admins can read messages" on public.messages
for select to authenticated using (public.is_portfolio_admin());

drop policy if exists "Admins can update messages" on public.messages;
create policy "Admins can update messages" on public.messages
for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admins can delete messages" on public.messages;
create policy "Admins can delete messages" on public.messages
for delete to authenticated using (public.is_portfolio_admin());

-- Seed content: insert once; edit or add more projects from the portfolio admin panel.
insert into public.projects (title, slug, category, description, tech_stack, github_url, live_url, featured, sort_order)
values
('7-MAKTAB', '7-maktab', 'Education platform', 'Maktab uchun yangiliklar, galereya, tadbirlar va administrator boshqaruv panelini birlashtirgan rasmiy raqamli platforma.', array['React','TypeScript','Supabase','Cloudflare'], 'https://github.com/bekruzbek-dev/maktab-tizim', 'https://maktab-tizim.bekruz219.workers.dev/', true, 1),
('ITEX EDU', 'itex-edu', 'Learning platform', 'Ta’lim jarayonini raqamli muhitga olib kirishga yo‘naltirilgan ITEX EDU loyihasi.', array['Web','Supabase'], null, 'https://itex-school.netlify.app/', true, 2),
('OVOZ', 'ovoz', 'Voice assistant concept', 'O‘zbek tiliga yo‘naltirilgan ovozli yordamchi konsepsiyasi va brauzer nutq texnologiyalari tajribasi.', array['JavaScript','Web Speech API','HTML','CSS'], 'https://github.com/bekruzbek-dev/OVOZ', null, false, 3),
('BREND ROWS', 'brend-rows', 'Android commerce', 'Mobil savdo tajribasiga yo‘naltirilgan Android do‘kon ilovasi loyihasi.', array['Android'], 'https://github.com/bekruzbek-dev/brend-rows-app', null, false, 4)
on conflict (slug) do nothing;

-- IMPORTANT: after creating your Supabase Auth user, grant admin role manually:
-- update public.profiles
-- set role = 'admin'
-- where id = (select id from auth.users where email = 'YOUR_ADMIN_EMAIL');
-- Never expose the service_role key in the frontend.
