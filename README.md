# PulseChat AI (Next.js + Groq)

A production-style AI chatbot web app built with Next.js App Router and Groq API integration.

## Features

- Modern chat UI with user and assistant message bubbles
- Auto-scroll to latest message
- Typing indicator while waiting for AI response
- Send on Enter and button click
- Fixed bottom input composer
- Local storage chat persistence
- Clear chat button
- Copy assistant message button
- Regenerate latest assistant response
- Strong backend validation and structured API responses

## Tech Stack

- Next.js 16 (App Router)
- React 19 + TypeScript
- Tailwind CSS 4
- Groq Chat Completions API

## Project Structure

```text
src/
	app/
		api/chat/route.ts            # Backend route that talks to Groq
		globals.css                  # Visual theme + animations
		layout.tsx                   # Root layout + custom fonts
		page.tsx                     # App entry
	components/chat/
		chat-app.tsx                 # Main chat orchestration
		chat-header.tsx              # Header + clear chat
		chat-input.tsx               # Composer
		empty-state.tsx              # Starter prompts
		message-bubble.tsx           # Chat bubble UI
		typing-indicator.tsx         # Loading animation
	lib/
		chat-types.ts                # Shared API and UI types
		chat-validation.ts           # Request sanitization + validation
		groq.ts                      # Groq HTTP integration layer
```

## Environment Variables

Create a local environment file:

```bash
cp .env.local.example .env.local
```

Required values:

```env
GROQ_API_KEY=your_groq_api_key_here
# Optional
GROQ_MODEL=llama-3.3-70b-versatile
```

## Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## API Contract

Endpoint:

```http
POST /api/chat
```

Request body:

```json
{
	"message": "Explain server components",
	"history": [
		{ "role": "user", "content": "What is Next.js?" },
		{ "role": "assistant", "content": "Next.js is a React framework..." }
	]
}
```

Success response:

```json
{
	"status": "success",
	"message": "AI response generated successfully.",
	"data": {
		"reply": "Server Components run on the server...",
		"model": "llama-3.3-70b-versatile",
		"usage": {
			"promptTokens": 123,
			"completionTokens": 87,
			"totalTokens": 210
		}
	}
}
```

Error response:

```json
{
	"status": "error",
	"message": "Message cannot be empty.",
	"data": null
}
```

## Production Notes

- Keep `GROQ_API_KEY` server-side only.
- Do not expose secrets using `NEXT_PUBLIC_`.
- For larger-scale deployments, add rate-limiting and request logging on `POST /api/chat`.
