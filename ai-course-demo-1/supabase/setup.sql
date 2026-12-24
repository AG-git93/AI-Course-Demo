-- Sahaay demo: run this once in Supabase -> SQL Editor -> New query -> Run.
-- It creates one small table of 24 FICTIONAL FAQs that the website can read.
-- Visitors can only READ these rows. They cannot add, change or delete anything.

create table if not exists public.faqs (
  id text primary key,
  category text not null default 'General',
  question text not null,
  answer text not null,
  sort_order int not null default 0
);

-- Adds the category column if an earlier version of this file made the table.
alter table public.faqs add column if not exists category text not null default 'General';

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
insert into public.faqs (id, category, question, answer, sort_order) values
  ('order', 'Orders', 'Where is my order?',
   'Demo order #DEMO-1042 left our pretend warehouse yesterday and should arrive in 2 to 3 days. (Loaded from Supabase.)', 1),
  ('return', 'Returns', 'How do I return an item?',
   'In this demo, returns are free within 30 days. Go to "My Orders", choose the item and press "Return". (Loaded from Supabase.)', 2),
  ('address', 'Delivery', 'How do I change my delivery address?',
   'You can change the address until the order ships. Open "My Orders", then "Edit delivery address". (Loaded from Supabase.)', 3),
  ('cancel', 'Orders', 'Can I cancel my order?',
   'Yes, until it ships. Open "My Orders", choose the order and press "Cancel". Demo cancellations are instant.', 4),
  ('change-items', 'Orders', 'Can I add another item to an order?',
   'Not once it is placed. Place a second order within 2 hours and our pretend warehouse will pack them together.', 5),
  ('missing-item', 'Orders', 'What if something is missing from my box?',
   'Tell us within 7 days. We would send the missing piece free, usually the next working day.', 6),
  ('gift-wrap', 'Orders', 'Do you offer gift wrapping?',
   'Yes. Tick "Wrap as a gift" at checkout. It costs 49 demo rupees and includes a handwritten card.', 7),
  ('delivery-time', 'Delivery', 'How long does delivery take?',
   'Standard delivery takes 3 to 5 days. Express takes 1 to 2 days in our demo cities.', 8),
  ('delivery-cost', 'Delivery', 'How much does shipping cost?',
   'Shipping is free above 499 demo rupees. Below that it is a flat 40.', 9),
  ('missed-delivery', 'Delivery', 'What happens if I miss the courier?',
   'The courier tries twice more on the next two working days, then holds the parcel at a pickup point for 5 days.', 10),
  ('international', 'Delivery', 'Do you ship to other countries?',
   'Not yet. This pretend shop only ships within India.', 11),
  ('refund-time', 'Returns', 'When will I get my refund?',
   'Refunds reach your original payment method 5 to 7 working days after the item is back with us.', 12),
  ('exchange-size', 'Returns', 'Can I exchange for a different size?',
   'Yes. Choose "Exchange" instead of "Return" and pick the new size. We collect and deliver in one visit.', 13),
  ('damaged', 'Returns', 'My item arrived damaged. What now?',
   'Sorry about that! Send a photo within 48 hours and we would arrange a free replacement.', 14),
  ('non-returnable', 'Returns', 'Which items cannot be returned?',
   'Opened beauty products, innerwear and gift cards cannot be returned in this demo.', 15),
  ('payment-methods', 'Payments', 'Which payment methods do you accept?',
   'Our demo checkout shows UPI, cards, net banking and cash on delivery. No real payment is ever taken.', 16),
  ('payment-failed', 'Payments', 'My payment failed but money was deducted.',
   'Banks usually reverse failed payments within 3 to 5 working days. In this demo, no money ever moves.', 17),
  ('coupon', 'Payments', 'Why is my coupon not working?',
   'Check the expiry date and the minimum spend. The code DEMO10 only works on orders above 999.', 18),
  ('invoice', 'Payments', 'How do I download an invoice?',
   'Open "My Orders", choose the order and press "Download invoice" to get a PDF.', 19),
  ('reset-password', 'Account', 'How do I reset my password?',
   'Press "Forgot password" on the sign-in page and follow the emailed link. It lasts 30 minutes.', 20),
  ('update-phone', 'Account', 'How do I update my phone number?',
   'Go to "Profile", then "Contact details". We would send a code to the new number to confirm it.', 21),
  ('delete-account', 'Account', 'How do I delete my account?',
   'Go to "Profile", then "Privacy", and press "Delete account". You have 14 days to change your mind.', 22),
  ('warranty', 'Products', 'Does my product have a warranty?',
   'Pretend electronics come with a 1-year warranty. The product page lists what it covers.', 23),
  ('back-in-stock', 'Products', 'When will a sold-out item be back?',
   'Press "Notify me" on the product page and we would email you as soon as it returns.', 24)
on conflict (id) do update
  set category = excluded.category,
      question = excluded.question,
      answer = excluded.answer,
      sort_order = excluded.sort_order;
