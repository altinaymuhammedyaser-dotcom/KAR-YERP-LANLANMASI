-- İki dağıtımın (Netlify / Cloudflare) sohbet verilerini aynı Supabase projesinde birbirinden ayırır.
-- İstek başına x-site-id başlığı okunur; başlık yoksa eski Netlify davranışı ('netlify') kullanılır.

alter table public.coach_conversations
  add column if not exists site text not null default 'netlify'
  check (site in ('netlify','cloudflare'));

alter table public.coach_messages
  add column if not exists site text not null default 'netlify'
  check (site in ('netlify','cloudflare'));

create index if not exists coach_conversations_user_site_updated_idx
  on public.coach_conversations(user_id, site, updated_at desc);
create index if not exists coach_messages_user_site_conversation_created_idx
  on public.coach_messages(user_id, site, conversation_id, created_at, id);

create or replace function public.coach_site()
returns text language sql stable as $$
  select coalesce((nullif(current_setting('request.headers', true), '')::json ->> 'x-site-id'), 'netlify');
$$;

drop policy if exists coach_conversations_select_own on public.coach_conversations;
create policy coach_conversations_select_own on public.coach_conversations
  for select to authenticated using (user_id = auth.uid() and site = public.coach_site());

drop policy if exists coach_conversations_insert_own on public.coach_conversations;
create policy coach_conversations_insert_own on public.coach_conversations
  for insert to authenticated with check (user_id = auth.uid() and site = public.coach_site());

drop policy if exists coach_conversations_update_own on public.coach_conversations;
create policy coach_conversations_update_own on public.coach_conversations
  for update to authenticated
  using (user_id = auth.uid() and site = public.coach_site())
  with check (user_id = auth.uid() and site = public.coach_site());

drop policy if exists coach_conversations_delete_own on public.coach_conversations;
create policy coach_conversations_delete_own on public.coach_conversations
  for delete to authenticated using (user_id = auth.uid() and site = public.coach_site());

drop policy if exists coach_messages_select_own on public.coach_messages;
create policy coach_messages_select_own on public.coach_messages
  for select to authenticated using (user_id = auth.uid() and site = public.coach_site());

drop policy if exists coach_messages_insert_own on public.coach_messages;
create policy coach_messages_insert_own on public.coach_messages
  for insert to authenticated with check (
    user_id = auth.uid() and site = public.coach_site() and exists (
      select 1 from public.coach_conversations c
      where c.id = conversation_id and c.user_id = auth.uid() and c.site = public.coach_site()
    )
  );

drop policy if exists coach_messages_delete_own on public.coach_messages;
create policy coach_messages_delete_own on public.coach_messages
  for delete to authenticated using (user_id = auth.uid() and site = public.coach_site());

revoke all on public.coach_conversations from anon, public;
revoke all on public.coach_messages from anon, public;
grant select, insert, update, delete on public.coach_conversations to authenticated;
grant select, insert, delete on public.coach_messages to authenticated;
grant usage, select on sequence public.coach_messages_id_seq to authenticated;
