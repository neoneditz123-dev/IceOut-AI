# IceOut AI
1. `npm install`
2. Copy `.env.example` to `.env` and paste your GroqCloud key.
3. `npm run dev`

The key stays in the dev server (vite.config.js), never in the browser. To deploy, move that handler to a serverless function.
Screenshots and PDFs are read in the browser (OCR data downloads on first use). Only masked text goes to Groq; names and addresses are not masked. Tracker and ledger are saved in this browser. `npm test` runs 20 rule tests (not AI accuracy). Not legal advice.
