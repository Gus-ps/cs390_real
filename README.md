# Mythic Ledger - AI Dungeon Master

Minimal, modern, fantasy-lite MERN app that lets players forge characters and adventure with an AI Dungeon Master powered by Gemini.

## Overview
Problem: Solo or small-group GMs need fast, evocative story prompts and branching choices without heavy prep.
Target audience: Tabletop players and storytellers who want guided, choice-driven sessions on demand.

## Features
- JWT auth (register, login, protected routes).
- Character vault with full CRUD (create, list, edit, delete) and owner-only mutations.
- AI Dungeon Master (Gemini 3 Pro Preview) that maintains context, returns narration + dialogue, and suggests next actions.
- Chat-style UX with quick-action buttons sourced from the model’s structured response.
- Persistent API client that stores JWT in `localStorage` and sends `Authorization` headers.

## Tech Stack
- Frontend: React 18, Vite, React Router.
- Backend: Node.js, Express, MongoDB/Mongoose, JWT, bcrypt.
- AI: Gemini via `@google/genai` (model `gemini-3-pro-preview`).

## Installation
### Backend
1) `cd backend`
2) `cp .env.example .env` and set:
   - `PORT=4000`
   - `MONGO_URI` (MongoDB Atlas connection string)
   - `JWT_SECRET` (strong random value)
   - `GEMINI_API_KEY` (from Google AI Studio)
3) Install and run: `npm install`; then `npm run dev` (or `npm start`).
4) Health check: `GET http://localhost:4000/api/health`

### Frontend
1) `cd frontend`
2) `npm install`
3) Create `.env` (optional) with `VITE_API_URL=http://localhost:4000/api`
4) `npm run dev` and open the printed URL (default http://localhost:5173)

## API Reference
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- Characters: `GET /api/characters`, `GET /api/characters/:id`, `POST /api/characters` (auth), `PUT /api/characters/:id` (owner), `DELETE /api/characters/:id` (owner)
- AI DM: `POST /api/characters/:id/chat` (auth, owner) with body `{ message, history? }`

Consistent JSON responses; 401/403 returned for unauthorized or non-owner mutations.

## Screenshots
These are lightweight placeholders—replace with real captures after running locally.

1) Auth: ![Auth](data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAuMBgR6jttuAAAAASUVORK5CYII=)
2) Roster: ![Roster](data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAU0BzbrnTwAAAABJRU5ErkJggg==)
3) DM Chat: ![DM Chat](data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8z/CfAQAFgwJqH5ZC8gAAAABJRU5ErkJggg==)

## Notes for use
- Tokens live in `localStorage` as `ttrpg_token`.
- Protected UI routes redirect to `/login` if missing/invalid token.
- Model prompts request structured JSON: narration, reply, and 3–5 action options; the UI renders these as quick-action buttons.
