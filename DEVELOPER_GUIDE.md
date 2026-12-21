# Web architecture

Run `npm ci` on Node 22. Use `npm run dev` for development, or `npm run build` followed by `npm start` to preview the static files. The preview command downloads a pinned static server via npx. No Next.js API routes are required.

- The browser loads [Puter.js](https://docs.puter.com/AI/chat/) in Header. The user action initiates authentication and inference. Do not embed a shared provider key in client code.
- app/utils/cloud.ts handles validation, model calls, a two-minute timeout and response parsing. A timeout stops waiting and may leave a request running at the provider.
- app/utils/prompts.ts defines prompt templates, labels and download extensions. Keep LanguageSelector and CodeOutput in sync with any language additions.
- next.config.js embeds the Rust, R and C++ files from examples. The comparison feature uses these exact files. No submitted code is passed to a compiler.
- npm test compiles the browser adapter and exercises it with a simulated provider. CI also runs bash quality/examples.sh with g++, rustc and Rscript, builds the static site and checks production dependencies for critical advisories.
- Before release, test a non-sensitive snippet in a signed-in Puter session, including the popup, quota errors and all four AI actions. A passing build cannot establish account access or model availability.

## Vercel checks

The repository uses Vercel's static preset with no runtime functions. The browser test serves the configured output directory with the global response headers and mocks Puter. The app's Stop waiting action releases the editor but cannot cancel provider billing. A public deployment must permit popup authentication. Avoid adding a same-origin opener policy that severs popup communication.
