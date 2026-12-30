# Luma Residence

A 12-section landing page for a fictional coastal residence, with smooth scrolling, a day/night hero, a horizontal story and drawn blossom artwork. Built with Vite, GSAP and Lenis.

## Run it

```bash
npm install
npm run dev
npm run build
```

On Vercel, import the repository and keep the default Vite settings.

## Change the content

- **Text, photos, phone and address:** `index.html`
- **Colours and layout:** `src/style.css` (colours are at the top, in `:root`)
- **Enquiry email:** `CONTACT_EMAIL` in `src/main.js`. The form opens the visitor's email app; it has no server behind it.

The brand, address, phone number and figures are placeholders.

## Credits

- Photos are loaded from [Unsplash](https://unsplash.com/license).
- `public/fonts/luma-didone.woff2` is a narrowed version of Bodoni Moda (SIL Open Font License, see `public/fonts/OFL.txt`), made by `tools/make-font.mjs`.
