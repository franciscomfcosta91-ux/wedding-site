-- Initial schema for the bilingual wedding editorial platform.
-- Public visitors (anon role) can only read published content.
-- Only users listed in admin_users can write anything.

create extension if not exists pgcrypto;
create extension if not exists unaccent;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type content_status as enum ('draft', 'scheduled', 'published', 'archived');
create type site_lang as enum ('pt', 'en');
create type category_key as enum ('planning', 'costs', 'inspiration', 'fashion', 'food', 'venues', 'honeymoon');

-- ---------------------------------------------------------------------------
-- Administrators
-- ---------------------------------------------------------------------------
create table admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_users where user_id = auth.uid());
$$;
revoke all on function is_admin() from public;
grant execute on function is_admin() to anon, authenticated;

-- Shared updated_at trigger
create or replace function set_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Media library
-- ---------------------------------------------------------------------------
create table media (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp', 'image/avif')),
  width int not null check (width > 0),
  height int not null check (height > 0),
  bytes int not null check (bytes > 0),
  alt_pt text not null default '',
  alt_en text not null default '',
  caption_pt text,
  caption_en text,
  credit text,
  license text not null,
  copyright_owner text not null,
  source_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger media_updated_at before update on media for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- Authors
-- ---------------------------------------------------------------------------
create table authors (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  role_pt text,
  role_en text,
  bio_pt text,
  bio_en text,
  avatar_id uuid references media (id) on delete set null,
  same_as text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger authors_updated_at before update on authors for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- Articles
-- ---------------------------------------------------------------------------
create table translation_groups (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

create table articles (
  id uuid primary key default gen_random_uuid(),
  translation_group_id uuid not null references translation_groups (id) on delete restrict,
  lang site_lang not null,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 120),
  category category_key not null,
  title text not null check (length(title) between 1 and 200),
  subtitle text,
  excerpt text not null default '',
  content jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  author_id uuid references authors (id) on delete set null,
  featured_image_id uuid references media (id) on delete set null,
  status content_status not null default 'draft',
  published_at timestamptz,
  content_updated_at timestamptz,
  last_reviewed_at timestamptz,
  needs_review boolean not null default false,
  seo_title text,
  meta_description text,
  og_title text,
  og_description text,
  og_image_id uuid references media (id) on delete set null,
  canonical_url text,
  noindex boolean not null default false,
  has_affiliate_links boolean not null default false,
  is_featured boolean not null default false,
  sources jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  related_tool_keys text[] not null default '{}',
  reading_minutes int not null default 1 check (reading_minutes > 0),
  search_text tsvector,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (lang, slug),
  unique (translation_group_id, lang),
  check (status not in ('published', 'scheduled') or published_at is not null)
);
create index articles_public_idx on articles (lang, status, published_at desc);
create index articles_category_idx on articles (lang, category, published_at desc);
create index articles_search_idx on articles using gin (search_text);
create trigger articles_updated_at before update on articles for each row execute function set_updated_at();

create or replace function articles_search_text() returns trigger language plpgsql as $$
begin
  new.search_text :=
    setweight(to_tsvector('simple', unaccent(coalesce(new.title, ''))), 'A') ||
    setweight(to_tsvector('simple', unaccent(coalesce(new.subtitle, ''))), 'B') ||
    setweight(to_tsvector('simple', unaccent(coalesce(new.excerpt, ''))), 'B');
  return new;
end;
$$;
create trigger articles_search before insert or update of title, subtitle, excerpt on articles
  for each row execute function articles_search_text();

-- Slug history: changing a published slug keeps the old URL working (301).
create table article_slug_history (
  lang site_lang not null,
  slug text not null,
  article_id uuid not null references articles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (lang, slug)
);

create or replace function articles_track_slug() returns trigger language plpgsql as $$
begin
  if old.slug <> new.slug and old.status = 'published' then
    insert into article_slug_history (lang, slug, article_id)
    values (old.lang, old.slug, old.id)
    on conflict (lang, slug) do update set article_id = excluded.article_id, created_at = now();
  end if;
  -- A slug that becomes live again must not keep redirecting elsewhere.
  delete from article_slug_history where lang = new.lang and slug = new.slug;
  return new;
end;
$$;
create trigger articles_slug_history after update of slug on articles
  for each row execute function articles_track_slug();

create table article_revisions (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references articles (id) on delete cascade,
  snapshot jsonb not null,
  note text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index article_revisions_article_idx on article_revisions (article_id, created_at desc);

create table tags (
  id uuid primary key default gen_random_uuid(),
  lang site_lang not null,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  unique (lang, slug)
);

create table article_tags (
  article_id uuid not null references articles (id) on delete cascade,
  tag_id uuid not null references tags (id) on delete cascade,
  primary key (article_id, tag_id)
);

create table related_articles (
  article_id uuid not null references articles (id) on delete cascade,
  related_id uuid not null references articles (id) on delete cascade,
  position int not null default 0,
  primary key (article_id, related_id),
  check (article_id <> related_id)
);

-- ---------------------------------------------------------------------------
-- Manual redirects
-- ---------------------------------------------------------------------------
create table redirects (
  id uuid primary key default gen_random_uuid(),
  from_path text not null unique check (from_path ~ '^/'),
  to_path text not null check (to_path ~ '^/'),
  permanent boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Affiliate links
-- ---------------------------------------------------------------------------
create table affiliate_links (
  id uuid primary key default gen_random_uuid(),
  internal_label text not null,
  provider text not null check (provider ~ '^[a-z0-9-]+$'),
  item_name text not null,
  description_pt text,
  description_en text,
  destination_url text,
  affiliate_url text not null check (affiliate_url ~ '^https://'),
  market text,
  lang site_lang,
  image_id uuid references media (id) on delete set null,
  image_license text,
  last_checked_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger affiliate_links_updated_at before update on affiliate_links for each row execute function set_updated_at();

create table article_affiliate_links (
  article_id uuid not null references articles (id) on delete cascade,
  affiliate_link_id uuid not null references affiliate_links (id) on delete cascade,
  primary key (article_id, affiliate_link_id)
);

-- ---------------------------------------------------------------------------
-- Digital products (sold through an external checkout)
-- ---------------------------------------------------------------------------
create table products (
  id uuid primary key default gen_random_uuid(),
  translation_group_id uuid not null references translation_groups (id) on delete restrict,
  lang site_lang not null,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  excerpt text not null default '',
  description jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  price_label text,
  checkout_url text check (checkout_url is null or checkout_url ~ '^https://'),
  file_format text,
  cover_image_id uuid references media (id) on delete set null,
  status content_status not null default 'draft',
  published_at timestamptz,
  seo_title text,
  meta_description text,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (lang, slug),
  unique (translation_group_id, lang),
  check (status not in ('published', 'scheduled') or published_at is not null)
);
create trigger products_updated_at before update on products for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- AI assistant request log (no article bodies or personal data stored)
-- ---------------------------------------------------------------------------
create table ai_requests (
  id uuid primary key default gen_random_uuid(),
  task text not null,
  provider text not null,
  model text not null,
  input_tokens int,
  output_tokens int,
  estimated_cost_usd numeric(10, 5),
  status text not null check (status in ('ok', 'error', 'rejected')),
  error_code text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table admin_users enable row level security;
alter table media enable row level security;
alter table authors enable row level security;
alter table translation_groups enable row level security;
alter table articles enable row level security;
alter table article_slug_history enable row level security;
alter table article_revisions enable row level security;
alter table tags enable row level security;
alter table article_tags enable row level security;
alter table related_articles enable row level security;
alter table redirects enable row level security;
alter table affiliate_links enable row level security;
alter table article_affiliate_links enable row level security;
alter table products enable row level security;
alter table ai_requests enable row level security;

-- Admin: full access everywhere.
do $$
declare t text;
begin
  foreach t in array array['media','authors','translation_groups','articles','article_slug_history',
    'article_revisions','tags','article_tags','related_articles','redirects','affiliate_links',
    'article_affiliate_links','products','ai_requests']
  loop
    execute format('create policy admin_all on %I for all to authenticated using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

create policy admin_read_self on admin_users for select to authenticated using (user_id = auth.uid());

-- Public read access: only what is needed to render published pages.
create or replace function is_live(s content_status, p timestamptz) returns boolean
language sql stable as $$
  select s in ('published', 'scheduled') and p is not null and p <= now();
$$;

create policy public_read on articles for select to anon, authenticated using (is_live(status, published_at));
create policy public_read on products for select to anon, authenticated using (is_live(status, published_at));
create policy public_read on media for select to anon, authenticated using (true);
create policy public_read on authors for select to anon, authenticated using (true);
create policy public_read on tags for select to anon, authenticated using (true);
create policy public_read on article_tags for select to anon, authenticated using (true);
create policy public_read on related_articles for select to anon, authenticated using (true);
create policy public_read on article_slug_history for select to anon, authenticated using (true);
create policy public_read on redirects for select to anon, authenticated using (true);
create policy public_read on affiliate_links for select to anon, authenticated using (is_active);
create policy public_read on article_affiliate_links for select to anon, authenticated using (true);

-- ---------------------------------------------------------------------------
-- Storage bucket for images (public read, admin write)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy media_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and is_admin());
create policy media_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and is_admin());
create policy media_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and is_admin());
