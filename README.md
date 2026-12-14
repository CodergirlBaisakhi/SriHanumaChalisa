# Sri Hanuman Chalisa

Read **Sri Hanuman Chalisa** in Hindi, Odia, English, Bengali, Tamil, Telugu, Kannada, Malayalam, Gujarati, Marathi, Punjabi, and Assamese.

- Choose a language from the chips
- Or type a language name in search (`odia`, `oriya`, `tamil`, `bangla`...)
- Optionally show English meaning under each verse

Live site: https://codergirlbaisakhi.github.io/SriHanumaChalisa/

Each language has its own page (`/odia/`, `/tamil/`, ...), prerendered to static HTML at build time so search engines can read the full text.

## Search engine setup (one time)

1. Open [Google Search Console](https://search.google.com/search-console), add a **URL prefix** property for `https://codergirlbaisakhi.github.io/SriHanumaChalisa/`.
2. Choose **HTML file** verification, download the `google....html` file, put it in `public/`, commit and push. Wait for the deploy, then click **Verify**.
3. In **Sitemaps**, submit `sitemap.xml`.
4. Use **URL inspection** on the home page and a few language pages and click **Request indexing**.

If you change the site address (for example a custom domain), update `SITE_URL` in `src/app/seo.ts` and the URLs in `public/sitemap.xml` and `public/robots.txt`.

## Local run

```bash
npm install
npm start
```

Then open http://localhost:4200/

## Build

```bash
npx ng build --configuration production --base-href /SriHanumaChalisa/
```

The original hymn is the 16th-century Awadhi composition of Tulsidas (public domain). Other languages show the same verses in that script for recitation.
