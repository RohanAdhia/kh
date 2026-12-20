# Key Hue

A responsive colour discovery playground. Press any key or tap **Discover a colour** to request a fresh random HEX colour, then copy its value.

## Colour sources
- Random HEX: [DumbAPIs Color](https://dumbapis.com/docs/color/) — public endpoint, no API key.
- Colour name: [The Color API](https://www.thecolorapi.com/docs) — looks up a descriptive name for the returned HEX value.
- Fallback: Web Crypto generates a random 24-bit HEX colour locally if the random-colour service is unavailable. The name then displays as “A new discovery”.

## Run locally
Open `index.html` in a browser. No build step or dependencies required.

## Deploy
Static-site friendly (GitHub Pages supported). Keep the `CNAME` file at the repository root when deploying to the existing custom domain.
