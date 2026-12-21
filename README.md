# NeuralCode · Web edition

Translate snippets between 15 languages, detect the source, explain a program in plain English or add inline comments. This is a static Next.js export. Visitors need a browser and internet access. No local AI server or model installation is required.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Farupdas0825%2Fai-code-translator)

## Deploy your existing repository on Vercel

1. Open [Import project](https://vercel.com/new), select **arupdas0825/ai-code-translator** and keep the root directory at `./`. Import the existing repo to receive future main pushes. The button above creates a separate copy.
2. Use **Other** for the framework preset and Node.js **22.x**. Leave dashboard command overrides off. The committed vercel.json installs development build tools with `npm ci --include=dev`, runs `npm run build` and serves `out`.
3. Leave environment variables empty, including SITE_BASE_PATH. Click **Deploy**. No API key, database, local model, R compiler or Rust toolchain is needed on Vercel.
4. On the resulting HTTPS URL, try **Compare examples** first. For AI translation allow the Puter popup, sign in and use a non-sensitive snippet. Review your account's usage terms.

For an existing Vercel project, remove any old output override pointing to `.next` or `public`, check the production branch is `main`, and redeploy. This project has no server routes.

## Try it

1. Choose Rust, R or C++ as source and another as target. **Compare examples** loads two bundled implementations of the same calculation. Both print `mean=6.0, above=2`. This comparison uses reference code and does not contact the AI model.
2. Paste your own snippet, up to 15,000 characters. Choose **Translate Code**, **Explain** or **Comment**. Allow the Puter sign-in popup if asked.
3. Review the output, copy it or download a source file. The swap control moves a translation back into the input for a reverse translation.

Supported languages include Python, JavaScript, TypeScript, Java, C++, C, Go, Rust, R, PHP, Ruby, Swift, Kotlin, Bash and SQL.

## Data and cost

The page loads Puter.js from js.puter.com and fonts from Google. AI requests send your code to Puter and its model provider under your own account. Detection sends up to 1,500 characters. Sign-in, usage limits and charges depend on your account. Do not paste sensitive code or credentials. The app keeps its last 20 results in tab memory. Clearing them does not affect provider records. The editor never runs submitted or generated code. Review and test results separately.

## Other static hosts

Download the **neuralcode-web** artifact of a successful [quality run](https://github.com/arupdas0825/ai-code-translator/actions/workflows/quality.yml) and serve its extracted contents at the root of an HTTPS static site. Alternatively configure a static host with Node 22, install command `npm ci`, build command `npm run build` and publish directory `out`. No backend secrets are required. For a subdirectory rebuild with `SITE_BASE_PATH=/ai-code-translator`.

See [developer guide](DEVELOPER_GUIDE.md) for validation and architecture. The original research paper describes the earlier desktop setup.
