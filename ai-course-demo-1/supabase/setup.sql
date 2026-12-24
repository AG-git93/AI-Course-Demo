-- Sahaay demo: run this once in Supabase -> SQL Editor -> New query -> Run.
-- It creates one small table of FICTIONAL FAQs that the website can read.
-- Visitors can only READ these rows. They cannot add, change or delete anything.

create table if not exists public.faqs (
  id text primary key,
  question text not null,
  answer text not null,
  sort_order int not null default 0
);

-- Row Level Security: lock the table by default...
alter table public.faqs enable row level security;

-- ...then allow read-only access for website visitors.
grant select on public.faqs to anon;

drop policy if exists "Anyone can read demo FAQs" on public.faqs;
create policy "Anyone can read demo FAQs"
  on public.faqs for select
  to anon
  using (true);

-- Fictional demo rows. The ids match the chat keywords in src/demoData.js.
insert into public.faqs (id, question, answer, sort_order) values
  ('order', 'Where is my order?',
   'Demo order #DEMO-1042 left our pretend warehouse yesterday and should arrive in 2 to 3 days. (Loaded from Supabase.)', 1),
  ('return', 'How do I return an item?',
   'In this demo, returns are free within 30 days. Go to "My Orders", choose the item and press "Return". (Loaded from Supabase.)', 2),
  ('address', 'How do I change my delivery address?',
   'You can change the address until the order ships. Open "My Orders", then "Edit delivery address". (Loaded from Supabase.)', 3)
on conflict (id) do update
  set question = excluded.question,
      answer = excluded.answer,
      sort_order = excluded.sort_order;
