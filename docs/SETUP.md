# Setting up the shop manager

The manager works in **demo mode** until Supabase is connected: open `/manage/`, sign in with any email and password, and try everything with sample data. Demo data stays in that browser only and no SMS is sent.

Follow these steps once to switch to **live mode**, where your father's records are saved online.

## 1. Create the database (Supabase, free)

1. Sign in at [supabase.com](https://supabase.com) and click **New project**. Pick the **Singapore** or **Mumbai** region, which are closest to Bangladesh. Save the database password somewhere safe.
2. Open **SQL Editor → New query**, paste the whole of `supabase/migrations/0001_shop.sql`, and click **Run**.
3. Go to **Authentication → Sign In / Providers** and turn **off** "Allow new users to sign up". Only people you add can log in.
4. Go to **Authentication → Users → Add user** and create your father's login (email and password). Copy the new user's **UID**.
5. Back in the SQL Editor, run this, with the UID you copied:
   ```sql
   insert into staff (user_id, name) values ('PASTE-UID-HERE', 'আব্বা');
   ```
6. Go to **Project Settings → API** and copy the **Project URL** and the **anon public** key.

## 2. Connect the website

Create a file called `.env.local` in the project folder (it is not committed to git):

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

Run `npm run dev`, open http://localhost:3000/manage/ and log in with your father's email and password. The yellow "ডেমো" bar should be gone.

The anon key is meant to be public: the database rules in `0001_shop.sql` only let users listed in `staff` read or change shop records. Anyone can read published books, because the public site shows them.

## 3. Add the books

In the manager, open **বই** and add the real books. With Supabase connected, the public site reads the book list when it is built. Step 4 sets up an automatic rebuild, so a change your father makes shows on the site within a few minutes.

## What is not done yet (step 4)

- SMS: receipts, reminders and "it's back in stock" messages are saved in the `sms_queue` table as "pending". (When your father changes a book from "শেষ" to in stock, a database trigger queues an SMS for everyone who asked.) Step 4 connects a Bangladeshi SMS gateway that sends them, and adds the automatic overdue reminders.
- Hosting on Cloudflare Pages and the automatic rebuild when books change.
