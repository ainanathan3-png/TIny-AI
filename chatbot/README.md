# Tiny AI Chatbot

Standalone Next.js chat app. Chat requests go through a server route, so the OpenAI API key is never included in browser code.

## Run locally

1. Copy `.env.example` to `.env.local`.
2. Set `OPENAI_API_KEY` in `.env.local`.
3. From this folder, run `npm install` and `npm run dev`.
4. Open `http://localhost:3000`.

The app uses `gpt-4o-mini` by default. Set `OPENAI_MODEL` to use another model available to your API account. Never commit `.env.local` or share your API key.

## Deploy to Vercel

Import the GitHub repository as a new Vercel project and set **Root Directory** to `chatbot`. Add `OPENAI_API_KEY` in the project's Environment Variables, then deploy. Vercel will assign the project its own `*.vercel.app` URL; a custom domain can be added in Vercel's domain settings.
