# Going live: Supabase, SMS and Cloudflare

Until these steps are done, everything works in **demo mode**. Open `/manage/` and sign in with any email to try the shop manager with sample data. Demo data stays in that browser, and no SMS is sent.

There are four parts. Do them in order. All of it fits in the free plans; only SMS costs money.

1. Supabase: the database and logins (about 10 minutes)
2. SMS: the account with Alpha SMS and the sender function (about 15 minutes, plus their verification time)
3. Cloudflare Pages: putting the site online (about 10 minutes)
4. Automatic rebuild when your father changes books (about 5 minutes)

---

## 1. Supabase: database and logins

1. Sign in at [supabase.com](https://supabase.com) and click **New project**. Pick the **Singapore** or **Mumbai** region, the closest to Bangladesh. Save the database password somewhere safe.
2. Open **SQL Editor → New query**. Paste all of `supabase/migrations/0001_shop.sql` and click **Run**. Then do the same with `supabase/migrations/0002_sms.sql`, and then `supabase/migrations/0003_photos.sql` (adds book photos and the `book-photos` storage bucket).
3. Go to **Authentication → Sign In / Providers** and turn **off** "Allow new users to sign up". Only people you add yourself can log in.
4. Go to **Authentication → Users → Add user** and create your father's login with an email and password. Copy the new user's **UID**.
5. Back in the SQL Editor, run this with the UID you copied:
   ```sql
   insert into staff (user_id, name) values ('PASTE-UID-HERE', 'আব্বা');
   ```
6. Go to **Project Settings → API Keys** and copy the **Project URL** and the **publishable** key (older projects call it the **anon** key).

Create a file named `.env.local` in the project folder. It is not committed to git.

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...   (or the anon key)
```

Run `npm run dev`, open http://localhost:3000/manage/ and log in with your father's email. The yellow "ডেমো" bar should be gone. Add a few real books in **বই**.

The publishable key is meant to be public. The rules in `0001_shop.sql` only let users listed in `staff` see or change shop records. Anyone can read published books, and anyone can leave a number for an out-of-stock book.

---

## 2. SMS with Alpha SMS (sms.net.bd)

### Open the account

1. Sign up at [sms.net.bd](https://sms.net.bd) (Alpha SMS). They verify accounts with an NID.
2. Use **non-masking** SMS. It's the cheapest kind and needs no trade licence or sender-name approval. Messages come from a number, not from "Islamia Library".
3. Recharge with bKash or Nagad. At the time of writing the smallest package was **৳1,500 at ৳0.40 per SMS**, valid for 6 months with the balance carried forward. Check their [pricing page](https://sms.bd/Pricing/) for the current rate.
4. In the SMS panel, open **API** and copy your **API key**.

Every message the shop sends fits in **one** Bangla SMS (70 characters), so each one costs a single SMS:

| When | Example |
| --- | --- |
| Cash sale | ইসলামিয়া লাইব্রেরি: ৳১,২৫০ এর কেনাকাটার জন্য ধন্যবাদ। |
| Sale on baki | ইসলামিয়া লাইব্রেরি: বাকি ৳১,০০০ রইল, দেবেন ১৪ ডিসেম্বর। ধন্যবাদ। |
| Baki reminder | ইসলামিয়া লাইব্রেরি: আপনার ৳১০০০ বাকি, কথা ছিল ১৪ ডিসেম্বর। |
| Back in stock | ইসলামিয়া লাইব্রেরি: "জীববিজ্ঞান গাইড" এসেছে। |

### Deploy the sender function

The function in `supabase/functions/send-sms/` sends whatever is waiting in the `sms_queue` table.

Use the Supabase CLI from the project folder. It runs through `npx`, so there is nothing to install.

```bash
npx supabase login
npx supabase link --project-ref YOUR-PROJECT-REF     # the xxxx in https://xxxx.supabase.co
npx supabase functions deploy send-sms
npx supabase secrets set SMS_API_KEY=your-alpha-sms-api-key CRON_SECRET=make-up-a-long-random-string
```

`supabase/config.toml` turns off Supabase's built-in token check for this function, because the function checks callers itself. Only the cron job, using `CRON_SECRET`, or your father's signed-in manager can make it send.

### Schedule it

In the Supabase dashboard, open **Integrations → Cron** and enable it. Also enable the **pg_net** extension under **Database → Extensions**. Then run this in the SQL Editor, using your own project URL and the same `CRON_SECRET`:

```sql
select vault.create_secret('https://xxxx.supabase.co', 'project_url');
select vault.create_secret('the-same-long-random-string', 'cron_secret');

-- Send waiting SMS every 5 minutes. The manager also asks for an immediate send after each sale.
select cron.schedule('send-sms', '*/5 * * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/send-sms',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
    ),
    body := '{}'::jsonb
  );
$$);

-- Queue automatic baki reminders every day at 10 AM Bangladesh time (04:00 UTC).
select cron.schedule('baki-reminders', '0 4 * * *', $$ select queue_due_reminders(); $$);
```

**How the reminders work:** the first reminder goes on the promised date plus the delay your father picked on the sale (সেদিনই, ৩ দিন পর or ৭ দিন পর). After that one goes every 7 days, at most 3 in total, until the baki is paid. He can also send one by hand from the বাকির খাতা.

**Checking it:** the manager's home screen shows how many SMS went out in the last 30 days, how many are waiting, and how many failed. If some failed, for example because the balance ran out, the **আবার পাঠান** button tries them again. Error details are in the `sms_queue` table's `error` column.

---

## 3. Put the site online with Cloudflare Pages

1. Merge the branch into `main` on GitHub.
2. In the [Cloudflare dashboard](https://dash.cloudflare.com), open **Workers & Pages → Create application → Pages → Import an existing Git repository**, and pick `Project_Library`.
3. Build settings:
   - Framework preset: **Next.js (Static HTML Export)**
   - Build command: `npm run build`
   - Build output directory: `out`
4. Under **Environment variables**, add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the same values as in `.env.local`) and `NODE_VERSION` = `22`.
5. Click **Save and Deploy**. The site appears at `https://<name>.pages.dev`, and the manager is at `https://<name>.pages.dev/manage/`. You can add your own domain later under **Custom domains**.

Every push to `main` deploys automatically.

---

## 4. Rebuild when your father changes books

The public pages are built ahead of time, so a book change shows after the next build.

1. In Cloudflare Pages, open your project's **Settings → Builds → Deploy hooks**, create a hook for `main`, and copy its URL.
2. In Supabase, open **Database → Webhooks → Create a new hook**:
   - Table: `books`; events: Insert, Update, Delete
   - Type: HTTP Request, method **POST**, URL: the deploy hook URL
3. Now a book saved in the manager appears on the site in about two minutes.
