# Sahaay: customer-support demo

A small React + Vite website for a classroom demo. It shows sample FAQ cards
you can search and filter, and a chat box with scripted replies. The name button
at the top right opens a New Year celebration.

**Everything here is demo data.** There are no live AI calls, no logins and
no real customer information.

## Run it

```bash
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

## Where things are

- `src/demoData.js`: the fictional FAQs and chat replies (edit these first)
- `src/App.jsx`: the page layout and chat behaviour
- `src/Celebration.jsx`: the New Year screen (snow, confetti, fireworks)
- `src/App.css`, `src/index.css`, `src/Celebration.css`: the styling

## Connect to Supabase (optional)

The FAQ cards can be loaded from a Supabase table. Without this, the site
uses the local demo data and says "Local demo data" above the cards.

1. In Supabase, open **SQL Editor**, paste in `supabase/setup.sql` and press **Run**.
   This creates a read-only `faqs` table with 24 fictional rows. It is safe to
   run again if you set the table up with an earlier version.
2. In Supabase, open **Project Settings -> API Keys** and copy the
   **publishable key** (starts with `sb_publishable_`).
3. Open `.env.local` and paste the key after `VITE_SUPABASE_PUBLISHABLE_KEY=`.
4. Stop and restart `npm run dev`. The cards should now say "Loaded from Supabase".

**Never** put the database password or a secret / service_role key in this
project. Anything in a `VITE_` setting is visible to every website visitor.
`.env.local` is ignored by git, so it won't be saved to version control.

The `.claude/skills/` folder holds Supabase's helper guides for Claude Code.
