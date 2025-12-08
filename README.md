# Mythic Ledger - AI Dungeon Master

A modern, fantasy-themed MERN application that lets players create characters and embark on interactive storytelling adventures with an AI Dungeon Master powered by Google's Gemini API.

## Overview

**Problem:** Solo players and small groups often want engaging, choice-driven RPG experiences without the overhead of preparing campaigns or finding a dedicated Game Master.

**Solution:** Mythic Ledger provides an AI-powered Dungeon Master that crafts immersive narratives, responds to player actions, and offers meaningful choicesall in a sleek, chat-based interface.

**Target Audience:** Tabletop RPG enthusiasts, creative writers, and storytelling fans who want on-demand, personalized adventures.

## Features

- **User Authentication** - Secure JWT-based registration and login with protected routes
- **Character Management** - Full CRUD operations for player characters with custom name, class, race, campaign topic, and backstory
- **AI Dungeon Master** - Powered by Gemini 2.5 Pro, maintains story context across conversations
- **Persistent Chat History** - Conversations are saved to the database and restored when you return
- **Interactive Storytelling** - AI provides narrative descriptions, dialogue, and 3-5 action choices as clickable buttons
- **Chat-style Interface** - Characters displayed as sidebar tabs, main area dedicated to the chat experience
- **Owner-only Authorization** - Users can only view/edit/delete their own characters (403 Forbidden otherwise)

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React 18, Vite, React Router v6 |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB with Mongoose ODM |
| **Authentication** | JWT (JSON Web Tokens), bcrypt |
| **AI Integration** | Google Gemini API (model: gemini-2.5-pro) |

## Installation

### Prerequisites
- Node.js (v18+)
- MongoDB (local or Atlas)
- Google AI Studio API key

### Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file with:
```
PORT=4000
MONGO_URI=mongodb+srv://your-connection-string
JWT_SECRET=your-secure-random-secret
GEMINI_API_KEY=your-google-ai-api-key
```

Start the server:
```bash
npm run dev
```

Verify: GET http://localhost:4000/api/health

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## API Reference

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/register | Create new user | No |
| POST | /api/auth/login | Login, receive JWT | No |
| GET | /api/auth/me | Get current user | Yes |

### Characters
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /api/characters | List user's characters | Yes |
| GET | /api/characters/:id | Get single character | Yes (owner) |
| POST | /api/characters | Create character | Yes |
| PUT | /api/characters/:id | Update character | Yes (owner) |
| DELETE | /api/characters/:id | Delete character | Yes (owner) |

### Chat (AI Dungeon Master)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /api/chat/character/:id/history | Get chat history | Yes (owner) |
| POST | /api/chat/character/:id/message | Send message to DM | Yes (owner) |
| DELETE | /api/chat/character/:id/history | Clear chat history | Yes (owner) |

## Screenshots

> Replace these placeholders with actual screenshots

1. **Login/Register Page**
   ![Auth Screenshot](screenshots/auth.png)

2. **Character Sidebar & Chat Interface**
   ![Dashboard Screenshot](screenshots/dashboard.png)

3. **AI Dungeon Master Response with Action Buttons**
   ![Chat Screenshot](screenshots/chat.png)

## Project Structure

```
backend/
  src/
    config/         # Database configuration
    controllers/    # Route handlers
    middleware/     # Auth & error handling
    models/         # Mongoose schemas (User, Character, Chat)
    routes/         # API routes
    services/       # Gemini AI service
frontend/
  src/
    api/            # API client
    components/     # Reusable UI components
    context/        # Auth context provider
    pages/          # Page components
```

## Notes

- JWT tokens stored in localStorage as `ttrpg_token`
- Protected routes redirect to /login if no valid token
- AI responds with structured JSON: narration, reply, and options (action buttons)
- Chat history persists in MongoDB and loads automatically
