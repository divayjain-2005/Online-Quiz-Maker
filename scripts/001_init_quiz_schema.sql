-- Enable extension for UUID generation if not already enabled
create extension if not exists pgcrypto;

-- Quizzes created by authenticated users
create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  created_at timestamptz not null default now()
);

-- Questions belong to a quiz
create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  prompt text not null,
  order_index int not null default 0,
  created_at timestamptz not null default now()
);

-- Options belong to a question
create table if not exists public.quiz_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  text text not null,
  is_correct boolean not null default false,
  created_at timestamptz not null default now()
);

-- Attempts per user per quiz
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  score int default 0
);

-- Answers per attempt
create table if not exists public.quiz_attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.quiz_attempts(id) on delete cascade,
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  selected_option_id uuid not null references public.quiz_options(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Helpful FKs for PostgREST relations
alter table public.quiz_questions
  add constraint fk_questions_quiz
  foreign key (quiz_id) references public.quizzes(id) on delete cascade;

alter table public.quiz_options
  add constraint fk_options_question
  foreign key (question_id) references public.quiz_questions(id) on delete cascade;

-- RLS
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_options enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_attempt_answers enable row level security;

-- Policies: Quizzes
create policy if not exists quizzes_select_all_auth
on public.quizzes for select
to authenticated
using (true);

create policy if not exists quizzes_insert_creator
on public.quizzes for insert
to authenticated
with check (auth.uid() = creator_id);

create policy if not exists quizzes_update_owner
on public.quizzes for update
to authenticated
using (auth.uid() = creator_id)
with check (auth.uid() = creator_id);

create policy if not exists quizzes_delete_owner
on public.quizzes for delete
to authenticated
using (auth.uid() = creator_id);

-- Policies: Questions (anyone can read to take quizzes; only owners can write)
create policy if not exists questions_select_all_auth
on public.quiz_questions for select
to authenticated
using (true);

create policy if not exists questions_write_owner
on public.quiz_questions for all
to authenticated
using (
  exists (
    select 1 from public.quizzes q
    where q.id = quiz_id and q.creator_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.quizzes q
    where q.id = quiz_id and q.creator_id = auth.uid()
  )
);

-- Policies: Options (same as questions)
create policy if not exists options_select_all_auth
on public.quiz_options for select
to authenticated
using (true);

create policy if not exists options_write_owner
on public.quiz_options for all
to authenticated
using (
  exists (
    select 1 from public.quiz_questions qq
    join public.quizzes q on q.id = qq.quiz_id
    where qq.id = question_id and q.creator_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.quiz_questions qq
    join public.quizzes q on q.id = qq.quiz_id
    where qq.id = question_id and q.creator_id = auth.uid()
  )
);

-- Policies: Attempts (owner-only read/write)
create policy if not exists attempts_select_owner
on public.quiz_attempts for select
to authenticated
using (auth.uid() = user_id);

create policy if not exists attempts_insert_owner
on public.quiz_attempts for insert
to authenticated
with check (auth.uid() = user_id);

create policy if not exists attempts_update_owner
on public.quiz_attempts for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Policies: Attempt Answers (owner-only)
create policy if not exists attempt_answers_select_owner
on public.quiz_attempt_answers for select
to authenticated
using (
  exists (
    select 1 from public.quiz_attempts a
    where a.id = attempt_id and a.user_id = auth.uid()
  )
);

create policy if not exists attempt_answers_insert_owner
on public.quiz_attempt_answers for insert
to authenticated
with check (
  exists (
    select 1 from public.quiz_attempts a
    where a.id = attempt_id and a.user_id = auth.uid()
  )
);
