# Meetly – Video Conferencing Application

A full-featured video conferencing application built with the MERN stack (MongoDB, Express, React, Node.js) and WebRTC. This application allows users to create and join video meetings, chat in real-time, and share their screens. It supports both authenticated users and guest access.

## Features

- Real-time video & audio via WebRTC
- In-meeting chat
- Screen sharing
- Guest access without signup
- User authentication and meeting history
- Robust error handling (ErrorBoundary, Network monitor, global ErrorContext)
- Session management for guests (expiry warnings)

## Tech Stack

- Frontend: React, MUI, axios, socket.io-client, WebRTC
- Backend: Node.js, Express, MongoDB, Mongoose, Socket.io

## Project Structure

```
backend/
  src/
    app.js
    controllers/
      guest.controller.js
      socketManager.js
      user.controller.js
    models/
      guestSession.model.js
      meeting.model.js
      user.model.js
    routes/
      guest.routes.js
      users.routes.js
  .env.example
  .gitignore

frontend/
  public/
    index.html
    manifest.json
    robots.txt
  src/
    App.js
    components/
      chat/
      common/
      video/
    contexts/
    hooks/
    pages/
    services/
    styles/
    utils/
  README.md (minimal – see root README)
  .gitignore
```

## How It Works

1. Frontend connects to backend via Socket.io, joins a room, and exchanges SDP/ICE for WebRTC peer connections.
2. Authenticated users store tokens in `localStorage`; guests use temporary sessions stored in `sessionStorage`.
3. `webrtcService.js` manages media, peer connections, and tracks; `VideoMeet.jsx` renders local/remote streams.
4. Error handling is centralized with an ErrorBoundary, NetworkStatusMonitor, and ErrorContext.

## Getting Started

### Prerequisites

- Node.js installed
- MongoDB Atlas or local MongoDB

### Setup

```
# Clone
git clone https://github.com/sthakri/meetly.git
cd meetly

# Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB credentials
npm start

# Frontend (new terminal)
cd ../frontend
npm install
npm start
```

Open http://localhost:3000 in your browser.

## API Endpoints

- POST `/api/v1/users/login`, `/register`, `/add_to_activity`
- GET `/api/v1/users/get_all_activity`
- POST `/api/v1/guest/create`, `/validate`, `/end`
- GET `/api/v1/guest/active-sessions/:meetingCode`

## Security

- Do not commit `.env` files. Use `backend/.env.example` as a template.
- Root and backend `.gitignore` configured to exclude secrets and `node_modules`.
- If credentials were exposed previously, rotate them in MongoDB Atlas.

---

Built with ❤️ using React and Node.js.
