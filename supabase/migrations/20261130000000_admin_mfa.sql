-- Require a multi-factor (aal2) session for every administrative write and
-- for reading unpublished content. A stolen password alone grants nothing.
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_users where user_id = auth.uid())
     and coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2';
$$;

-- Admin membership check that does not require aal2, used only to decide
-- whether to send a signed-in user to the MFA step.
create or replace function is_admin_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_users where user_id = auth.uid());
$$;
revoke all on function is_admin_member() from public;
grant execute on function is_admin_member() to authenticated;

-- Revision retention: keep the latest 50 revisions per article.
create or replace function prune_article_revisions() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from article_revisions
  where article_id = new.article_id
    and id not in (
      select id from article_revisions where article_id = new.article_id
      order by created_at desc limit 50
    );
  return new;
end;
$$;
create trigger article_revisions_prune after insert on article_revisions
  for each row execute function prune_article_revisions();
