-- Run this in your Supabase SQL Editor (Dashboard → SQL Editor → New query)

-- users
create table users (
  id uuid primary key references auth.users(id),
  username text unique not null,
  public_key text not null,
  created_at timestamptz default now()
);

-- conversations (direct messages only)
create table conversations (
  id uuid primary key default gen_random_uuid(),
  participant_a uuid references users(id),
  participant_b uuid references users(id),
  created_at timestamptz default now(),
  unique(participant_a, participant_b)
);

-- messages — server only sees ciphertext
create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations(id),
  sender_id uuid references users(id),
  ciphertext text not null,
  nonce text not null,
  created_at timestamptz default now()
);

-- Enable RLS
alter table users enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;

-- Users policies
create policy "users can read all users"
  on users for select
  using (true);

create policy "users can insert their own profile"
  on users for insert
  with check (id = auth.uid());

create policy "users can update their own profile"
  on users for update
  using (id = auth.uid());

-- Conversations policies
create policy "users can see their conversations"
  on conversations for select
  using (participant_a = auth.uid() or participant_b = auth.uid());

create policy "users can create conversations"
  on conversations for insert
  with check (participant_a = auth.uid() or participant_b = auth.uid());

-- Messages policies
create policy "users can see messages in their conversations"
  on messages for select
  using (
    conversation_id in (
      select id from conversations
      where participant_a = auth.uid() or participant_b = auth.uid()
    )
  );

create policy "users can insert messages in their conversations"
  on messages for insert
  with check (
    sender_id = auth.uid() and
    conversation_id in (
      select id from conversations
      where participant_a = auth.uid() or participant_b = auth.uid()
    )
  );

-- Enable Realtime on messages table
alter publication supabase_realtime add table messages;

-- Create indexes for performance
create index idx_messages_conversation_id on messages(conversation_id);
create index idx_messages_created_at on messages(created_at);
create index idx_conversations_participant_a on conversations(participant_a);
create index idx_conversations_participant_b on conversations(participant_b);
create index idx_users_username on users(username);
