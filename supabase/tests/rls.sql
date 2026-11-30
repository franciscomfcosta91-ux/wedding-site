-- RLS checks. Run after the stub and all migrations. Any failed assertion raises.
\set ON_ERROR_STOP on
insert into auth.users values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
insert into admin_users values ('00000000-0000-0000-0000-000000000001');
insert into translation_groups (id) values ('10000000-0000-0000-0000-000000000001');
insert into articles (translation_group_id, lang, slug, category, title, status, published_at) values
  ('10000000-0000-0000-0000-000000000001', 'pt', 'publicado', 'planning', 'Publicado', 'published', now() - interval '1 day'),
  ('10000000-0000-0000-0000-000000000001', 'en', 'draft', 'planning', 'Draft', 'draft', null);
insert into translation_groups (id) values ('10000000-0000-0000-0000-000000000002');
insert into articles (translation_group_id, lang, slug, category, title, status, published_at) values
  ('10000000-0000-0000-0000-000000000002', 'pt', 'agendado', 'costs', 'Agendado', 'scheduled', now() + interval '1 day');

-- Slug change on a published article creates a redirect entry.
update articles set slug = 'publicado-novo' where slug = 'publicado';
do $$ begin
  assert (select count(*) from article_slug_history where slug = 'publicado') = 1, 'slug history missing';
end $$;

insert into revenue_entries (period_month, source, gross, currency) values ('2026-11-01', 'adsense', 10, 'EUR');
insert into editorial_backlog (title, lang, market, search_intent, primary_keyword, cluster, priority) values ('t', 'pt', 'PT', 'informational', 'k', 'costs', 1);
insert into translation_groups (id) values ('10000000-0000-0000-0000-000000000009');
insert into products (translation_group_id, lang, slug, title, status) values ('10000000-0000-0000-0000-000000000009', 'pt', 'rascunho', 'Rascunho', 'draft');
do $$ begin
  begin
    insert into products (translation_group_id, lang, slug, title, status, published_at) values ('10000000-0000-0000-0000-000000000009', 'en', 'x', 'X', 'published', now());
    raise exception 'publishing a product without checkout must fail';
  exception when check_violation then null;
  end;
end $$;
insert into redirects (from_path, to_path) values ('/pt/a', '/pt/b');
do $$ begin
  begin
    insert into redirects (from_path, to_path) values ('/pt/b', '/pt/a');
    raise exception 'redirect loop must fail';
  exception when check_violation then null;
  end;
end $$;

set role anon;
do $$ begin
  assert (select count(*) from articles) = 1, 'anon must only see live articles';
  assert (select count(*) from revenue_entries) = 0, 'anon must not read revenue';
  assert (select count(*) from editorial_backlog) = 0, 'anon must not read backlog';
  assert (select count(*) from audit_log) = 0, 'anon must not read audit log';
  assert (select count(*) from ai_requests) = 0, 'anon must not read AI usage';
  assert (select count(*) from products) = 0, 'anon must not read draft products';
  assert (select count(*) from site_settings) = 1, 'anon must read public settings';
end $$;
do $$ begin
  begin
    update site_settings set data = '{"x":1}';
    if (select data from site_settings) = '{"x":1}'::jsonb then raise exception 'anon updated settings'; end if;
  exception when insufficient_privilege then null;
  end;
end $$;
do $$ begin
  begin
    insert into redirects (from_path, to_path) values ('/x', '/y');
    raise exception 'anon insert should fail';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
do $$ begin
  assert (select count(*) from articles) = 1, 'non-admin user must only see live articles';
  assert not is_admin(), 'non-admin flagged as admin';
end $$;
update articles set title = 'hacked';
do $$ begin
  assert (select count(*) from articles where title = 'hacked') = 0, 'non-admin update must not apply';
end $$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
set request.jwt.claims = '{"aal":"aal1"}';
do $$ begin
  assert not is_admin(), 'admin without MFA must not be treated as admin';
  assert is_admin_member(), 'admin membership not recognised';
  assert (select count(*) from articles) = 1, 'aal1 admin must only see live articles';
end $$;
set request.jwt.claims = '{"aal":"aal2"}';
do $$ begin
  assert is_admin(), 'admin not recognised';
  assert (select count(*) from articles) = 3, 'admin must see all articles';
end $$;
reset role;
\echo 'RLS checks passed'
