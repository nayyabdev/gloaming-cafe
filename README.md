# The Gloaming, fish, chips and coffee

    site/     the website. Upload only this folder.
    owner/    your private tool for opening booking letters. Never upload it. Open owner/index.html by double click.
    tools/    serve.py, local preview with the live security headers.

## Go live
1. Open `owner/index.html`, make your key, keep the key file safe and outside this project.
2. In `site/js/config.js` fill `ownerPublicKey`, and `whatsapp` or `endpoint`. Set the real `hours` and `sample: false`.
3. Put the real dishes, prices and allergens and the real books in `site/js/menu.js`; name, address, phone and the sample notes are in `site/index.html`.
4. Host it over HTTPS. `vercel.json` (Vercel) or `site/_headers` (Netlify, Cloudflare Pages) sets the security headers.

## What is encrypted
- Traffic: HTTPS, forced by HSTS once hosted.
- Bookings: locked in the guest's browser with ECDH P-256, HKDF-SHA-256 and AES-256-GCM. Only the owner's private key opens them.

Not covered: the site's own code and pictures (every browser must be able to read those), a hacked host that swaps the
code, a virus on either device, and WhatsApp showing who messaged you. Fonts come from Google Fonts.
A letter does not prove who sent it, so ring to confirm.

`endpoint` receives `POST {"letter": "GL1...."}` and should answer 2xx only after saving it.
