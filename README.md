# ইসলামিয়া লাইব্রেরি · Islamia Library

Website for Islamia Library, a textbook shop in Rayenda Bazar, Sarankhola, Bagerhat.

- **Public site**: a phone-first catalog of guides and books by class. Customers add what they need to **আমার তালিকা** (my list, kept on their phone), add whole class sets in one tap, and send the list to the shop as one WhatsApp message. For out-of-stock items they can leave their number to get an SMS when it is back.
- **Shop manager** at `/manage/`: a private Bangla app for sales, expenses, the baki ledger and the book list. It runs in demo mode until Supabase is connected. See [docs/SETUP.md](docs/SETUP.md).

Built with Next.js 16, Tailwind CSS 4 and TypeScript. The public site is exported as static files, so it can be hosted free on Cloudflare Pages.

## Run it on your computer

You need Node.js 20 or newer.

```bash
npm install
npm run dev      # open http://localhost:3000
```

## Where to change things

| What | File |
| --- | --- |
| Shop name, address, hours, WhatsApp number | `src/config/shop.ts` |
| Books (sample data for now) | `src/data/books.ts` |
| Shop sections (school, madrasa, honours, stationery…) and stock labels | `src/lib/catalog.ts` |
| Colours, fonts, dark mode | `src/app/globals.css` |
| Home page | `src/app/page.tsx` |
| Shop manager pages | `src/app/manage/` |
| Manager data (demo and Supabase) | `src/lib/manager/` |
| Database tables and security rules | `supabase/migrations/0001_shop.sql` |
| SMS wording | `src/lib/manager/baki.ts` |
| Catalog with search, class filter and set bundles | `src/app/books/` |
| My list (stored in the browser) | `src/lib/list.ts`, `src/app/list/` |
| "Tell me when it's back" | `src/components/AddToList.tsx`, `src/lib/alerts.ts` |
| Book page | `src/app/books/[id]/page.tsx` |

`src/lib/catalog.ts` is the only place pages get book data from. With Supabase keys set, it reads the books your father manages; without them it uses the sample list in `src/data/books.ts`.

## Build and deploy

```bash
npm run build    # writes the finished site to out/
npm run lint
```

Cloudflare Pages settings: build command `npm run build`, output directory `out`, environment variable `NODE_VERSION=22`.

## Design

Style C, "Bangla-cultural": red `#A3241B`, marigold `#E8A317` and teal `#0E6B66` on warm paper `#FBF4E6`, with kantha-stitch dashed borders. Galada for display text and Hind Siliguri for body text. Dark mode follows the phone's setting, and animations turn off for people who prefer reduced motion.
