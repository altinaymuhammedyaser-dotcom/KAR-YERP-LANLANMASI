-- AI Kariyer Koçu: kullanıcıya özel konuşma ve mesaj saklama
-- Güvenlik: RLS açık; kullanıcı sadece auth.uid() ile eşleşen kendi kayıtlarını okuyabilir/yazabilir.

create table if not exists public.coach_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Yeni sohbet' check (char_length(title) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.coach_messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.coach_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null check (char_length(content) between 1 and 6000),
  source text not null default 'ai' check (source in ('ai','local')),
  created_at timestamptz not null default now()
);

-- Conversation ownership is enforced by RLS policies below.
create index if not exists coach_conversations_user_updated_idx
  on public.coach_conversations(user_id, updated_at desc);
create index if not exists coach_messages_user_conversation_created_idx
  on public.coach_messages(user_id, conversation_id, created_at, id);

alter table public.coach_conversations enable row level security;
alter table public.coach_messages enable row level security;

drop policy if exists coach_conversations_select_own on public.coach_conversations;
create policy coach_conversations_select_own on public.coach_conversations
  for select to authenticated using (user_id = auth.uid());

drop policy if exists coach_conversations_insert_own on public.coach_conversations;
create policy coach_conversations_insert_own on public.coach_conversations
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists coach_conversations_update_own on public.coach_conversations;
create policy coach_conversations_update_own on public.coach_conversations
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists coach_conversations_delete_own on public.coach_conversations;
create policy coach_conversations_delete_own on public.coach_conversations
  for delete to authenticated using (user_id = auth.uid());

drop policy if exists coach_messages_select_own on public.coach_messages;
create policy coach_messages_select_own on public.coach_messages
  for select to authenticated using (user_id = auth.uid());

drop policy if exists coach_messages_insert_own on public.coach_messages;
create policy coach_messages_insert_own on public.coach_messages
  for insert to authenticated with check (
    user_id = auth.uid() and exists (
      select 1 from public.coach_conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  );

drop policy if exists coach_messages_delete_own on public.coach_messages;
create policy coach_messages_delete_own on public.coach_messages
  for delete to authenticated using (user_id = auth.uid());

revoke all on public.coach_conversations from anon, public;
revoke all on public.coach_messages from anon, public;
grant select, insert, update, delete on public.coach_conversations to authenticated;
grant select, insert, delete on public.coach_messages to authenticated;
grant usage, select on sequence public.coach_messages_id_seq to authenticated;
