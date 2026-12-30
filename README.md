# Ncube Money Book

A mobile-first money app: record deposits, expenses and transfers across business and personal accounts, send quotations and invoices with your own logo, set budgets and goals, and send daily reports to WhatsApp as text and PDF.

## Features

- **Accounts for everyone**: register with email and a 6-digit email code; sign in on any phone; reset a forgotten password by code.
- **Your picture**: add a profile photo; it greets you on the welcome screen when the app opens.
- **Shared book**: invite a partner by email so you both see and edit the same records.
- **Insights**: spending by category (donut), budget health table with 6-month sparklines, six-month trend, biggest changes and plain-language notes.
- **Calculators**: mortgage (with extra payments, payoff date and yearly schedule) and investment (monthly additions, contribution growth, inflation, yearly table, "make this a goal").
- **Money tips**: Spotlight Feed carousel, full-screen reader, shareable 1080×1350 images.
- **Deals**: Spotlight cards and full-frame profiles with tabs, swipe-to-next, unlock codes with points, shareable 1080×1920 images.
- **Loyalty card**: points for using the app (rules and daily caps enforced in the database), Bronze to Platinum tiers.
- **Feature tour** for new members, and **Backstage** for admins to publish tips and deals, see members and add admins.
- **Fold Menu** navigation, dark/light themes and 8 accent colours.
- **0–100**: a personal list of up to 100 desires in three groups. *You* things have dates, times, reminders and calendar export; *Money* things have prices, quantities, extra costs, savings and a monthly saving target; *God* things are prayer notes that can be marked answered with a testimony. Saved per person in `personal_items`.
- **Joint books**: couples send a request to join (invite into my book, or ask to join theirs); the partner accepts from their dashboard.
- **Intro**: before the welcome screen CUBE AI drops in, dances to floating music notes, then flies to its corner and opens the login page with a circle reveal (about 3 seconds, once per session, tap to skip, off with reduced motion). The markup and timing script are inline at the top of `index.html` so it shows before the app scripts load.
- **CUBE AI floating button** (`js/cubefab.js`): the robot hovers on every screen (top right on the welcome screen, bottom left in the app). Tapping it shows new money tips and unread messages, offers the demo account (or, inside the demo, the tour or a way out) and a mute switch. Now and then it pops up a money tip with a Read button; muted, it only shows a number badge (new tips + unread messages). Mute and seen tips are kept on the device. It hides while a form, chat, tour or Backstage is open.
- **App use and ratings** (`js/rating.js`): a heartbeat marks members as using the app; Backstage → Ratings shows who is online now, use today and this week, the current average rating with the star spread and each review. "Ask for ratings" makes CUBE AI pop up with 5 stars for every member while they use the app (with an optional push). Members can also rate from the menu.
- **Cash** (`js/cash.js`): cash accounts with their own currency (USD, ZiG, rand, pula, kwacha and more) shown in the Wallet as original banknote designs. Balances stay in the main currency (converted with the rate the member sets); Count cash writes the amount on hand and records the difference as a Cash count entry; Add and Spend take amounts in the note's own currency.
- **Wallet** (`js/wallet.js`): bank cards (accounts of kind `card` with bank, network, debit/credit/prepaid, balance and credit limit; no card numbers or expiry dates) shown as a colour-coded stack; colours are kept per bank in `bankColors`. Load balance is a transfer from another account, or money in marked Card load (left out of revenue).
- **Inbox and CUBE AI** (`js/inbox.js`, `sw.js`, `api/push.js`): members of a joint book chat with emojis; the admin posts news as CUBE AI (the animated robot) from the CUBE AI thread, optionally as a Web Push notification to every approved member who turned notifications on. Push uses VAPID keys: the public key is in `js/inbox.js` and `api/push.js`, the private key is the Vercel env var `VAPID_PRIVATE_JWK`. On iPhone, push works once Money Book is added to the Home Screen.
- **Monthly targets** (`js/targets.js`): revenue, expenses, investments and savings targets (Settings shared by the book). The dashboard, Budgets & goals and Insights show each month's actual, % above or below target, today's pace, and six-month bars with the target line (Insights adds the average). Savings count transfers into Savings accounts, expenses marked Savings and goal top-ups; investments count transfers into Investment accounts and expenses marked Investments; these two are left out of Expenses.
- **Admin approval**: new members see a "waiting for approval" screen with a WhatsApp button to +263 77 428 0811 until an admin approves them in Backstage → Approvals (or Decline). The database enforces it, so an unapproved account can't open books or save records.
- **Terms and Conditions** (`terms.html`): sign-up needs the "I agree" tick; members who joined earlier are asked once to agree. The accepted version and time are saved in `profiles.terms_version` / `terms_at`. Raise `TERMS_V` in `js/cloud.js` when the terms change to ask everyone again.
- **Accounts payable**: supplier invoices received and expenses still owed, with due dates, an overdue/ageing view, part payments (each payment is recorded as an expense), a WhatsApp/PDF list, and "Add to bills to pay" on accepted received quotes.
- **Your own categories**: choosing Other on an expense, deposit, budget or bill asks what it is, and the answer becomes a category shared by the book.
- **WhatsApp invites**: a request to someone without an account is saved and sent as a WhatsApp message with a sign-up link (`/?signup=email`); it turns into a normal request when they register.
- **Share any page as a picture**: the WhatsApp button (and Share this page in the menu) makes a branded JPEG of the current screen for the phone's share sheet. Uses html-to-image (MIT) in `js/vendor`.
- **Admin/User switch** for admins, with an admin dashboard in Backstage.
- **Demo**: the fictional Moyo family (Moyo Events & Catering, Harare) with four months of records and every section filled. Open it from the welcome screen or at `/#demo`. Nothing in the demo is saved.

## How it's built

Static site (no build step) on Vercel, with Neon for accounts and data.

| Path | What |
|---|---|
| `index.html`, `css/`, `js/` | the app (`app.js` core, `cloud.js` accounts and saving, `features-a/b/c.js` new features) |
| `vercel.json` | rewrites `/auth/*` to Neon Auth and `/db/*` to the Neon Data API, so sign-in cookies are first-party |
| `db/schema.sql` | tables, row-level security, points rules and admin functions |

Neon project: `moneybook` (`purple-pond-45925583`), branch `main`.

## Admins

The verified account `carlncube@gmail.com` becomes admin automatically on first sign-in. Admins can add other admins in Backstage → Admins (the person must register first). Open Backstage from the menu or at `/#admin`.

## Deploying to another domain

Add the new web address to Neon Auth's trusted domains (Neon console → Auth → Domains), otherwise sign-in is refused from that address.
