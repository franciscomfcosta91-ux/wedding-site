-- Monetisation, configuration and reporting.

-- ---------------------------------------------------------------------------
-- Public site settings (single row). Holds ONLY values that are public by
-- nature (ad configuration, verification tokens, crawler rules, legal
-- identity shown on the site). Never store secrets here.
-- ---------------------------------------------------------------------------
create table site_settings (
  id smallint primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into site_settings (id) values (1) on conflict do nothing;
create trigger site_settings_updated_at before update on site_settings for each row execute function set_updated_at();
alter table site_settings enable row level security;
create policy admin_update on site_settings for update to authenticated using (is_admin()) with check (is_admin());
create policy public_read on site_settings for select to anon, authenticated using (true);

-- ---------------------------------------------------------------------------
-- Articles: per-article advertising switch.
-- ---------------------------------------------------------------------------
alter table articles add column ads_disabled boolean not null default false;

-- Referenced media must not be deleted by accident.
alter table articles drop constraint articles_featured_image_id_fkey,
  add constraint articles_featured_image_id_fkey foreign key (featured_image_id) references media (id) on delete restrict;
alter table articles drop constraint articles_og_image_id_fkey,
  add constraint articles_og_image_id_fkey foreign key (og_image_id) references media (id) on delete restrict;
alter table media add column category text;

-- ---------------------------------------------------------------------------
-- Digital products
-- ---------------------------------------------------------------------------
create type product_category as enum (
  'budget_spreadsheet', 'planning_checklist', 'guest_list_spreadsheet', 'seating_template',
  'day_timeline', 'invitation_template', 'stationery_template', 'planning_bundle',
  'destination_guide', 'supplier_comparison'
);

alter table products drop column price_label;
alter table products
  add column category product_category,
  add column suggested_price numeric(10, 2) check (suggested_price is null or suggested_price >= 0),
  add column currency text check (currency in ('EUR', 'GBP', 'USD')),
  add column checkout_provider text not null default 'gumroad' check (checkout_provider ~ '^[a-z0-9-]+$'),
  add column features jsonb not null default '[]'::jsonb,
  add column included_files jsonb not null default '[]'::jsonb,
  add column benefits jsonb not null default '[]'::jsonb,
  add column compatibility text,
  add column instructions text,
  add column faqs jsonb not null default '[]'::jsonb,
  add column supported_languages text[] not null default '{}',
  add column display_order int not null default 0,
  add column related_tool_keys text[] not null default '{}',
  add constraint products_price_currency check ((suggested_price is null) = (currency is null)),
  -- A product can only be published when it can actually be bought.
  add constraint products_published_needs_checkout check (status <> 'published' or checkout_url is not null);
alter table products drop constraint products_cover_image_id_fkey,
  add constraint products_cover_image_id_fkey foreign key (cover_image_id) references media (id) on delete restrict;

create table product_media (
  product_id uuid not null references products (id) on delete cascade,
  media_id uuid not null references media (id) on delete restrict,
  position int not null default 0,
  primary key (product_id, media_id)
);
create table product_related_articles (
  product_id uuid not null references products (id) on delete cascade,
  article_id uuid not null references articles (id) on delete cascade,
  primary key (product_id, article_id)
);
create table product_related_products (
  product_id uuid not null references products (id) on delete cascade,
  related_id uuid not null references products (id) on delete cascade,
  primary key (product_id, related_id),
  check (product_id <> related_id)
);

alter table product_media enable row level security;
alter table product_related_articles enable row level security;
alter table product_related_products enable row level security;
create policy admin_all on product_media for all to authenticated using (is_admin()) with check (is_admin());
create policy admin_all on product_related_articles for all to authenticated using (is_admin()) with check (is_admin());
create policy admin_all on product_related_products for all to authenticated using (is_admin()) with check (is_admin());
-- Public may read relations only for live products.
create policy public_read on product_media for select to anon, authenticated
  using (exists (select 1 from products p where p.id = product_id and is_live(p.status, p.published_at)));
create policy public_read on product_related_articles for select to anon, authenticated
  using (exists (select 1 from products p where p.id = product_id and is_live(p.status, p.published_at)));
create policy public_read on product_related_products for select to anon, authenticated
  using (exists (select 1 from products p where p.id = product_id and is_live(p.status, p.published_at)));

-- ---------------------------------------------------------------------------
-- Redirects: no self-redirects, no loops, no chains.
-- ---------------------------------------------------------------------------
alter table redirects add constraint redirects_not_self check (from_path <> to_path);
create or replace function redirects_no_chains() returns trigger language plpgsql as $$
begin
  if exists (select 1 from redirects where from_path = new.to_path and id <> new.id) then
    raise exception 'Redirect target % is itself redirected (chain or loop)', new.to_path using errcode = '23514';
  end if;
  if exists (select 1 from redirects where to_path = new.from_path and id <> new.id) then
    raise exception 'Another redirect points to % (would create a chain)', new.from_path using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger redirects_no_chains before insert or update on redirects for each row execute function redirects_no_chains();

-- ---------------------------------------------------------------------------
-- Private reporting tables (admin only; no public policies at all).
-- ---------------------------------------------------------------------------
create table revenue_entries (
  id uuid primary key default gen_random_uuid(),
  period_month date not null check (extract(day from period_month) = 1),
  source text not null check (source ~ '^[a-z0-9-]+$'),
  gross numeric(12, 2) not null check (gross >= 0),
  fees numeric(12, 2) check (fees is null or fees >= 0),
  net numeric(12, 2),
  currency text not null check (currency in ('EUR', 'GBP', 'USD')),
  notes text,
  created_at timestamptz not null default now()
);

create table cost_entries (
  id uuid primary key default gen_random_uuid(),
  period_month date not null check (extract(day from period_month) = 1),
  category text not null check (category in ('domain', 'hosting', 'database', 'ai', 'email', 'media', 'other')),
  amount numeric(12, 2) not null check (amount >= 0),
  currency text not null check (currency in ('EUR', 'GBP', 'USD')),
  notes text,
  created_at timestamptz not null default now()
);

create type backlog_status as enum ('idea', 'planned', 'drafting', 'review', 'published', 'discarded');
create table editorial_backlog (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  lang site_lang not null,
  market text not null,
  search_intent text not null check (search_intent in ('informational', 'commercial', 'transactional', 'navigational')),
  primary_keyword text not null,
  secondary_keywords text[] not null default '{}',
  cluster category_key not null,
  related_articles text[] not null default '{}',
  related_tools text[] not null default '{}',
  monetization text[] not null default '{}',
  required_sources text,
  priority smallint not null check (priority between 1 and 5),
  status backlog_status not null default 'idea',
  article_id uuid references articles (id) on delete set null,
  -- Real keyword research data, entered or imported later. Never estimated.
  keyword_volume int check (keyword_volume is null or keyword_volume >= 0),
  keyword_source text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (lang, primary_keyword)
);
create trigger editorial_backlog_updated_at before update on editorial_backlog for each row execute function set_updated_at();

-- Append-only audit log of administrative actions.
create table audit_log (
  id bigint generated always as identity primary key,
  actor uuid references auth.users (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb,
  created_at timestamptz not null default now()
);

alter table revenue_entries enable row level security;
alter table cost_entries enable row level security;
alter table editorial_backlog enable row level security;
alter table audit_log enable row level security;
create policy admin_all on revenue_entries for all to authenticated using (is_admin()) with check (is_admin());
create policy admin_all on cost_entries for all to authenticated using (is_admin()) with check (is_admin());
create policy admin_all on editorial_backlog for all to authenticated using (is_admin()) with check (is_admin());
create policy admin_insert on audit_log for insert to authenticated with check (is_admin() and actor = auth.uid());
create policy admin_read on audit_log for select to authenticated using (is_admin());
