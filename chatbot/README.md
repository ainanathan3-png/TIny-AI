# Tiny AI Chatbot

Tiny AI runs Qwen 2.5 0.5B locally through Ollama. It needs no API key and sends chat requests only to the Ollama service on your own computer.

## Windows setup

1. Install [Ollama for Windows](https://ollama.com/download/windows).
2. Open PowerShell in this folder and download the model once:
   ```powershell
   npm run model:pull
   ```
3. Start the chat app:
   ```powershell
   npm install
   npm run dev
   ```
4. Open `http://localhost:3000`.

Ollama normally starts its local service after installation. If it is not running, start Ollama from the Start menu or run `ollama serve` in another terminal. The first model download needs internet; after that, prompts and inference run locally on your CPU.

The Vercel-hosted page cannot access a model on your computer. The deployed page therefore displays a local-only message; use `http://localhost:3000` while Ollama is running for private, on-device chat.
