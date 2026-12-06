# ইসলামিয়া লাইব্রেরি · Islamia Library

Website for Islamia Library, a textbook shop in Rayenda Bazar, Sarankhola, Bagerhat.

- **Public site** (this code, step 2): a phone-first catalog of textbooks by class. Customers browse and tap a button that opens the shop's WhatsApp with a message already written.
- **Shop manager** (step 3, coming next): a private Bangla app for sales, expenses, the baki ledger and SMS.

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
| Classes / levels and stock labels | `src/lib/catalog.ts` |
| Colours, fonts, dark mode | `src/app/globals.css` |
| Home page | `src/app/page.tsx` |
| Catalog with search and class filter | `src/app/books/` |
| Book page | `src/app/books/[id]/page.tsx` |

`src/lib/catalog.ts` is the only place pages get book data from. In step 3 it will read from the shop manager's database instead of `src/data/books.ts`.

## Build and deploy

```bash
npm run build    # writes the finished site to out/
npm run lint
```

Cloudflare Pages settings: build command `npm run build`, output directory `out`, environment variable `NODE_VERSION=22`.

## Design

Style C, "Bangla-cultural": red `#A3241B`, marigold `#E8A317` and teal `#0E6B66` on warm paper `#FBF4E6`, with kantha-stitch dashed borders. Galada for display text and Hind Siliguri for body text. Dark mode follows the phone's setting, and animations turn off for people who prefer reduced motion.
