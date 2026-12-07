# Christmas 2026 payment setup

The store uses the same Stripe account as single-book checkout. The Christmas checkout creates a one-time Stripe Checkout session on the server. It records the selected book IDs on the session so later catalog changes do not change an existing order. The shared single-book endpoint stays in place for single books.

## Stripe products and prices

In Stripe test mode first, create one active product and one **one-time USD** price for each row. Copy the Price IDs (the `price_…` values) to the matching server environment variables on the Books project.

| Stripe product name | Price | Environment variable |
| --- | ---: | --- |
| Christmas 2026 Single Series — Ebooks | $49.00 | `XMAS_STRIPE_PRICE_SERIES_EBOOK` |
| Christmas 2026 Single Series — Ebooks + Audio | $79.00 | `XMAS_STRIPE_PRICE_SERIES_AUDIO` |
| Christmas 2026 The Twelve — Ebooks | $199.00 | `XMAS_STRIPE_PRICE_THE_TWELVE` |
| Christmas 2026 The Full Arsenal — Ebooks + Audio | $299.00 | `XMAS_STRIPE_PRICE_FULL_ARSENAL` |
| Christmas 2026 Stocking Stuffer — Three Ebooks | $14.99 | `XMAS_STRIPE_PRICE_STOCKING_STUFFER` |

Set `XMAS_STRIPE_SECRET_KEY` to the test key for that account, then create a Stripe webhook for `https://books.apexflowlabs.com/api/christmas/webhook` (or the authorized test URL) that receives **`checkout.session.completed`** events. Put its signing secret in `XMAS_STRIPE_WEBHOOK_SECRET`. The route uses card payments and handles sessions tagged `campaign=publishing-christmas-2026`. The existing single-book webhook should ignore these sessions. Keep Stripe key mode, price mode and webhook mode aligned.

Set `XMAS_RESEND_API_KEY` to a Resend key with sending access and `XMAS_ORDER_FROM_EMAIL` to the verified Apex Flow Publishing House sender, using the form `Apex Flow Publishing House <orders@apexflowlabs.com>` if that address is verified. Delivery email uses the same library link as the Stripe success page. Keep these values server-side. Set `NEXT_PUBLIC_SITE_URL` to the exact externally reachable storefront origin for the environment.

## Prepare the private book files

Create a **private** Supabase Storage bucket named `publishing-christmas-2026` in the approved storage project. Leave anonymous and authenticated buyer access disabled at the bucket. Set `XMAS_STORAGE_SUPABASE_URL` to that project's URL and `XMAS_STORAGE_SUPABASE_SECRET_KEY` to its server-only secret. The app lists the files server-side and issues a five-minute signed URL for an entitled file when the purchaser clicks it. Stripe session IDs in a delivery email grant access to that order's library, so keep those links private except when intentionally gifting the order.

Upload the approved files for each released ebook that the bookstore catalog marks available. Use the catalog's series number and book number as the two-digit ID. For example, Series 1 Book 1 uses:

- `books/s01_b01.epub` and `books/s01_b01.pdf` for the approved ebook files.
- `books/s01_b01.mp3` for the finished full audiobook when it exists. Only copy finished recordings.
- `books/s01_b01.podcast.mp3` for that book's free podcast episode when it exists. Skip books without an episode.

Repeat the same mapping for all currently released ebooks. The Twelve and Full Arsenal cover the released titles across the 12-series catalog. They need both ebook files for every included title before checkout opens. Series bundles need both files for each released ebook in the chosen series. The Stocking Stuffer picker only accepts eligible ebooks with both files. As more audiobooks release, add the full MP3 under its existing book ID and update its availability in the bookstore catalog. Paid audio orders will see that file appear in their library. The two printable PDFs ship with the app and need no upload.

## Before enabling live checkout

1. Confirm the live catalog's released scope and January audiobook schedule. Confirm the correct artwork and digital files are in the private bucket. Test-mode checkouts should use the same book IDs and a private test bucket in the test storage project.
2. Run a test-mode order for each of the five offers, including two different series and a three-book pick. Check each Stripe subtotal, success screen and delivery email. Open the ebooks, an available audiobook, an available book's own podcast episode and both PDFs. Try an unopened Stripe session and a book outside the order, and confirm neither gives access to files.
3. After review, merge the PR. Create or copy the five prices into live mode and install the live webhook and live environment values above before accepting real orders. No Stripe, Resend, or storage resources are created by this PR.

The five Christmas offers and the five curated gift offers stop opening new checkouts at midnight Pacific after December 24. The New Year collections open December 26 and close at midnight Pacific after January 31. Full series, starter packs, problem collections, and the complete ebook library are evergreen. Sessions already opened can complete within Stripe's session window. Leave the webhook, email and private storage connected after the promotion so purchasers can continue to receive and open their files.

## Fixed ebook bundles

The bundle manifest comes from `D:/apex-work/books-ops/BUNDLES.json`. The storefront ships a trimmed copy in `lib/holiday-bundles.json`, artwork under `public/holiday-bundles` and gift PDFs under `assets/christmas`. Checkout derives the amount and product name from the server's fixed bundle record using Stripe's inline `price_data`. It records the exact EPUB book IDs on the session. Fixed offers need only the `books/<id>.epub` objects. The original five offers still use the dedicated Stripe Price IDs and still require EPUB and retail PDF files. Test and live IDs must be obtained in their respective mode.

On December 7 the project listed all five legacy Price ID variables, an order sender and a storage URL, but did not list `XMAS_STRIPE_SECRET_KEY`, `XMAS_STRIPE_WEBHOOK_SECRET`, `XMAS_RESEND_API_KEY` or `XMAS_STORAGE_SUPABASE_SECRET_KEY`. Connect the existing approved Stripe sandbox, sender, and private storage on a preview environment using server-only settings. Confirm the five test Prices, their active Products, and the private files before a vendor sandbox order. The local fixture test substitutes all three vendors and never initiates a real payment or sends email.
