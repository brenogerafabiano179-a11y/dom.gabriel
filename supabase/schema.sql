-- ============================================================================
-- Dom Gabriel — Vitrine + Painel administrativo
-- Schema para Supabase (PostgreSQL). Rodar no SQL Editor do projeto da loja.
-- Preparado para virar multiempresa no futuro: toda tabela tem store_id.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Lojas (hoje só a Dom Gabriel; base para SaaS multiempresa da Growthfy)
create table public.stores (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  created_at timestamptz not null default now()
);

-- Perfis dos usuários do painel (a senha fica no Supabase Auth, com hash bcrypt)
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null,
  email text not null,
  role text not null check (role in ('admin','editor')),
  active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  slug text not null,
  name text not null,
  icon text not null default 'shirt',
  cover_image text,
  sort_order int not null default 0,
  active boolean not null default true,
  unique (store_id, slug)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete restrict,
  slug text not null,
  name text not null,
  brand text,
  description text,
  price numeric(10,2) check (price is null or price >= 0),
  price_to numeric(10,2),
  promotional_price numeric(10,2),
  cash_price_override numeric(10,2),
  colors text[] not null default '{}',
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, slug),
  check (promotional_price is null or price is null or promotional_price < price)
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,               -- caminho no bucket product-images
  sort_order int not null default 0 -- 0 = foto principal
);

create table public.product_sizes (
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null,
  sort_order int not null default 0,
  primary key (product_id, size)
);

create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  slug text not null,
  name text not null,
  tagline text,
  description text,
  image text,
  price numeric(10,2) not null check (price > 0),
  items text[] not null default '{}',
  starts_at date,
  ends_at date,
  active boolean not null default true,
  unique (store_id, slug),
  check (ends_at is null or starts_at is null or ends_at >= starts_at)
);

create table public.promotion_products (
  promotion_id uuid not null references public.promotions(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  primary key (promotion_id, product_id)
);

-- Configurações: uma linha "published" e no máximo uma "draft" por loja.
-- store_settings = identidade + condições; store_theme = cores; section_settings = seções.
create table public.store_settings (
  store_id uuid not null references public.stores(id) on delete cascade,
  status text not null check (status in ('published','draft')),
  identity jsonb not null,
  hero jsonb not null,
  payment jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.users(id),
  primary key (store_id, status)
);

create table public.store_theme (
  store_id uuid not null references public.stores(id) on delete cascade,
  status text not null check (status in ('published','draft')),
  accent text not null default '#d4af37',
  background text not null default '#0a0a0a',
  primary key (store_id, status)
);

create table public.section_settings (
  store_id uuid not null references public.stores(id) on delete cascade,
  status text not null check (status in ('published','draft')),
  section text not null,
  enabled boolean not null default true,
  sort_order int not null,
  primary key (store_id, status, section)
);

create table public.activity_logs (
  id bigint generated always as identity primary key,
  store_id uuid not null references public.stores(id) on delete cascade,
  user_id uuid references public.users(id) on delete set null,
  user_name text not null,
  action text not null,
  entity text not null,
  entity_name text not null,
  created_at timestamptz not null default now()
);
create index on public.activity_logs (store_id, created_at desc);

-- ─────────────── Funções de permissão (usadas pelas políticas RLS) ───────────────
create or replace function public.my_store() returns uuid
language sql stable security definer set search_path = public as $$
  select store_id from public.users where id = auth.uid() and active
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.users where id = auth.uid() and active)
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.users where id = auth.uid() and active and role = 'admin')
$$;

-- ─────────────── RLS ───────────────
alter table public.stores enable row level security;
alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_sizes enable row level security;
alter table public.promotions enable row level security;
alter table public.promotion_products enable row level security;
alter table public.store_settings enable row level security;
alter table public.store_theme enable row level security;
alter table public.section_settings enable row level security;
alter table public.activity_logs enable row level security;

-- Vitrine pública: só o que está ativo / publicado
create policy "public read stores" on public.stores for select using (true);
create policy "public read categories" on public.categories for select using (active or store_id = public.my_store());
create policy "public read products" on public.products for select using (active or store_id = public.my_store());
create policy "public read images" on public.product_images for select using (true);
create policy "public read sizes" on public.product_sizes for select using (true);
create policy "public read promotions" on public.promotions for select using (
  (active and (starts_at is null or starts_at <= current_date) and (ends_at is null or ends_at >= current_date))
  or store_id = public.my_store());
create policy "public read promo products" on public.promotion_products for select using (true);
create policy "public read published settings" on public.store_settings for select using (status = 'published' or (public.is_admin() and store_id = public.my_store()));
create policy "public read published theme" on public.store_theme for select using (status = 'published' or (public.is_admin() and store_id = public.my_store()));
create policy "public read published sections" on public.section_settings for select using (status = 'published' or (public.is_admin() and store_id = public.my_store()));

-- Equipe (admin e editor): catálogo
create policy "staff write categories" on public.categories for all using (store_id = public.my_store()) with check (store_id = public.my_store());
create policy "staff write products" on public.products for all using (store_id = public.my_store()) with check (store_id = public.my_store());
create policy "staff write images" on public.product_images for all
  using (exists(select 1 from public.products p where p.id = product_id and p.store_id = public.my_store()))
  with check (exists(select 1 from public.products p where p.id = product_id and p.store_id = public.my_store()));
create policy "staff write sizes" on public.product_sizes for all
  using (exists(select 1 from public.products p where p.id = product_id and p.store_id = public.my_store()))
  with check (exists(select 1 from public.products p where p.id = product_id and p.store_id = public.my_store()));
create policy "staff write promotions" on public.promotions for all using (store_id = public.my_store()) with check (store_id = public.my_store());
create policy "staff write promo products" on public.promotion_products for all
  using (exists(select 1 from public.promotions p where p.id = promotion_id and p.store_id = public.my_store()))
  with check (exists(select 1 from public.promotions p where p.id = promotion_id and p.store_id = public.my_store()));

-- Só administrador: aparência, configurações e usuários
create policy "admin write settings" on public.store_settings for all using (public.is_admin() and store_id = public.my_store()) with check (public.is_admin() and store_id = public.my_store());
create policy "admin write theme" on public.store_theme for all using (public.is_admin() and store_id = public.my_store()) with check (public.is_admin() and store_id = public.my_store());
create policy "admin write sections" on public.section_settings for all using (public.is_admin() and store_id = public.my_store()) with check (public.is_admin() and store_id = public.my_store());
create policy "staff read users" on public.users for select using (store_id = public.my_store());
create policy "admin write users" on public.users for all using (public.is_admin() and store_id = public.my_store()) with check (public.is_admin() and store_id = public.my_store());

-- Histórico: a equipe lê e registra; ninguém edita nem apaga
create policy "staff read logs" on public.activity_logs for select using (store_id = public.my_store());
create policy "staff insert logs" on public.activity_logs for insert with check (store_id = public.my_store() and user_id = auth.uid());

-- ─────────────── Armazenamento das fotos ───────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "public read product images" on storage.objects for select using (bucket_id = 'product-images');
create policy "staff upload product images" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_staff() and (storage.foldername(name))[1] = public.my_store()::text);
create policy "staff update product images" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_staff() and (storage.foldername(name))[1] = public.my_store()::text);
create policy "staff delete product images" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.is_staff() and (storage.foldername(name))[1] = public.my_store()::text);

-- ─────────────── Loja inicial ───────────────
insert into public.stores (slug, name) values ('dom-gabriel', 'Dom Gabriel');
