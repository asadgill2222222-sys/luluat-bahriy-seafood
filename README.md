# Luluat Bahriy Seafood Restaurant

Luluat Bahriy is an independent seafood restaurant in the Old Market of Ras Al Khaimah, beside the fish market. Guests can explore the menu, find the restaurant and ask about an order by phone or WhatsApp.

## Pages

| Page | File |
| --- | --- |
| Home | [index.html](index.html) |
| Menu | [menu.html](menu.html) |
| Grilled fish | [menu/grilled-fish.html](menu/grilled-fish.html) |
| Shrimp | [menu/shrimp.html](menu/shrimp.html) |
| Seafood soup | [menu/seafood-soup.html](menu/seafood-soup.html) |
| Seafood tagen | [menu/seafood-tagen.html](menu/seafood-tagen.html) |
| The Old Market | [old-market.html](old-market.html) |
| Delivery | [delivery.html](delivery.html) |
| Style inspiration | [style-inspiration.html](style-inspiration.html) |
| About | [about.html](about.html) |
| FAQ & ordering | [faq.html](faq.html) |
| Contact | [contact.html](contact.html) |

## Before sharing

- **The owner has not yet confirmed WhatsApp on 054 374 7097.** Check that this number accepts both calls and WhatsApp messages. Open each dish link on a phone and check the prefilled message.
- Confirm the additional mobile number 050 300 9875 and landline 07 236 7763 on Contact. Check the street address, [map search](https://www.google.com/maps/search/?api=1&query=Luluat%20Bahriy%20Seafood%20Restaurant%20Old%20Market%20Ras%20Al%20Khaimah) and [Instagram profile](https://www.instagram.com/luluatbahriy/) with the owner.
- Ask the owner to check the four dishes, images, ordering information and closing rating. Guests confirm opening times directly with the restaurant.
- Check the [sharing preview](images/whatsapp-preview.jpg) and repeat the mobile audit after deployment.

## Deploy on Vercel

Import the GitHub repository with the repository root as the project directory. Select **Other** as the framework, leave the install and build commands empty and set the output directory to `.`. [vercel.json](vercel.json) sets the static hosting and response headers. [.vercelignore](.vercelignore) excludes the documentation, maintenance scripts, local checks and reports.

The configured origin is `https://luluat-bahriy-seafood.vercel.app`. Home uses `/`. Each other page keeps its `.html` path, including the four dishes under `menu/`. [404.html](404.html) uses root-relative assets and links at every depth. It carries `noindex` and is excluded from [sitemap.xml](sitemap.xml).

### Change the site origin

From the repository root, supply the new HTTP or HTTPS origin without a path, credentials, query or fragment.

```sh
node scripts/set-site-url.mjs https://example.com
```

The script reads the canonical URL in [index.html](index.html). It updates all HTML files, including the four dish pages and the 404, plus [robots.txt](robots.txt), the sitemap and this README. Repeating the same command leaves the files untouched. Redeploy after an origin change.

## Mobile loading

- The browser preloads the matching high-priority WebP for each opening photograph. Home uses the wide image at aspect ratios of 6:5 and above.
- Every image has dimensions, alt text and explicit responsive sizes. Below the opening photograph, images load lazily and decode asynchronously.
- [site.css](site.css) contains the palette, spacing and typography. All three local WOFF2 subsets preload with `font-display: swap`. The Arabic name uses Noto Naskh Arabic with right-to-left shaping. [site.js](site.js) runs after parsing.
- Give replacement images, fonts and icons new filenames because browsers can cache those assets for a year. HTML, CSS and JavaScript revalidate on each visit.

See [BRAND.md](BRAND.md) for the palette and type and [SECTIONS.md](SECTIONS.md) for the page and image inventory.

## Local verification

Run these commands from the repository root with Node.js, Chrome, Hallmark and Python 3. The local `qa/node_modules` symlink supplies `playwright-core`, `puppeteer-core`, `lighthouse` and `chrome-launcher`. In a fresh clone, install these packages under `qa/` or link an existing installation. [qa/server.mjs](qa/server.mjs) sets the Chrome executable path.

```sh
node qa/sloplint.mjs
node qa/check.mjs
node qa/hero-contrast.mjs
node qa/hero-brightness.mjs
python3 qa/contrast.py
node qa/shots.mjs
node qa/lh.mjs
```

Each browser check starts and stops its own local server. The layout checks cover the twelve pages and the 404 at 360, 390 and 430 pixels. The photo checks cover seven widths from 360 to 1920 pixels. Top-of-page screenshots at 390 × 844 go to `qa/reports/shots/`.

Lighthouse tests one page at a time and writes local reports to `lighthouse/` and scores to `lighthouse-summary.md`. After deployment, run `node qa/lh.mjs --live` to audit the configured origin and save separate results under `lighthouse/live/`.
