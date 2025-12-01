# Video Conferencing Application

A full-featured video conferencing application built with the MERN stack (MongoDB, Express, React, Node.js) and WebRTC. This application allows users to create and join video meetings, chat in real-time, and share their screens. It supports both authenticated users and guest access.

## 🚀 Features

### Core Features

- **Real-time Video & Audio:** High-quality video and audio communication using WebRTC.
- **Real-time Chat:** Instant messaging within meeting rooms.
- **Screen Sharing:** Share your screen with other participants.
- **Guest Access:** Join meetings instantly without creating an account.
- **Authentication:** Secure user registration and login system.
- **Meeting History:** Authenticated users can view their past meeting history.

### Advanced Features

- **Robust Error Handling:**
  - **Global Error Context:** Centralized error management for consistent UI feedback.
  - **Error Boundary:** Gracefully handles React component errors to prevent app crashes.
  - **Network Monitoring:** Real-time detection of network status (online/offline) with user alerts.
- **Session Management:**
  - **Guest Session Expiry:** Automatic warnings and session termination for guest users.
  - **Secure Tokens:** JWT-based authentication for users.

## 🛠️ Tech Stack

### Frontend

- **React:** UI library for building the user interface.
- **Material UI (MUI):** Component library for modern and responsive design.
- **Socket.io-client:** Real-time bidirectional event-based communication.
- **Axios:** Promise-based HTTP client for API requests.
- **WebRTC:** Web Real-Time Communication for peer-to-peer audio/video.

### Backend

- **Node.js & Express:** Server-side runtime and web framework.
- **MongoDB & Mongoose:** NoSQL database and object modeling.
- **Socket.io:** Real-time server-side communication.
- **Bcrypt:** Password hashing for security.
- **Cors:** Cross-Origin Resource Sharing middleware.

## 📂 Project Structure

The project is divided into two main directories: `backend` and `frontend`.

### Backend Structure (`/backend`)

```
backend/
├── src/
│   ├── controllers/        # Business logic for routes and sockets
│   │   ├── guest.controller.js    # Handles guest session creation/validation
│   │   ├── socketManager.js       # Manages Socket.io connections and events
│   │   └── user.controller.js     # Handles user auth and history
│   ├── models/             # Mongoose database schemas
│   │   ├── guestSession.model.js  # Schema for guest sessions
│   │   ├── meeting.model.js       # Schema for meeting records
│   │   └── user.model.js          # Schema for user data
│   ├── routes/             # API route definitions
│   │   ├── guest.routes.js        # Routes for guest API
│   │   └── users.routes.js        # Routes for user API
│   └── app.js              # Application entry point, server setup
├── .env                    # Environment variables
└── package.json            # Backend dependencies and scripts
```

### Frontend Structure (`/frontend`)

```
frontend/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── chat/           # Chat-related components (ChatPanel, ChatMessage)
│   │   ├── common/         # Shared components (ControlBar, ErrorBoundary, NetworkStatusMonitor)
│   │   └── video/          # Video-related components (VideoGrid, VideoPlayer)
│   ├── contexts/           # React Contexts for global state
│   │   ├── AuthContext.jsx # Manages user authentication and guest state
│   │   └── ErrorContext.jsx# Manages global error display
│   ├── hooks/              # Custom React hooks
│   │   ├── useChat.js      # Hook for chat logic
│   │   ├── useSessionExpiry.js # Hook for tracking session time
│   │   └── useWebRTC.js    # Hook for WebRTC connection logic
│   ├── pages/              # Main application pages
│   │   ├── authentication.jsx # Login/Register page
│   │   ├── history.jsx     # User meeting history page
│   │   ├── home.jsx        # Dashboard for authenticated users
│   │   ├── landing.jsx     # Public landing page
│   │   └── VideoMeet.jsx   # The main video meeting room
│   ├── services/           # External service integrations
│   │   ├── socketService.js# Socket.io connection wrapper
│   │   └── webrtcService.js# WebRTC implementation details
│   ├── utils/              # Utility functions and HOCs
│   │   ├── withAuth.jsx    # HOC for protected routes
│   │   └── withGuestOrAuth.jsx # HOC for routes accessible by guests or users
│   └── App.js              # Main component with routing setup
└── package.json            # Frontend dependencies and scripts
```

## ⚙️ How It Works

### 1. Connection & Signaling

- When a user joins a meeting room (e.g., `/abc-123`), the frontend connects to the backend via **Socket.io**.
- The `socketManager.js` on the backend handles the `join-call` event and notifies other participants in the room.
- **Signaling** occurs to establish a peer-to-peer connection:
  - Peers exchange **SDP (Session Description Protocol)** and **ICE Candidates** via the socket server.
  - Once connected, video and audio streams flow directly between peers using **WebRTC**.

### 2. Authentication & Guest Access

- **Users:** Can register and login. Their token is stored in `localStorage`. They have access to meeting history.
- **Guests:** Can join via the landing page. A temporary session is created via `/api/v1/guest/create`. Their session data is stored in `sessionStorage`.

### 3. Video & Audio Handling

- `webrtcService.js` manages the complexity of the `RTCPeerConnection` API.
- It handles getting user media (`navigator.mediaDevices.getUserMedia`), adding tracks to the connection, and handling remote streams.
- `VideoMeet.jsx` uses this service to render local and remote video streams.

### 4. Error Handling

- The app is wrapped in an `ErrorBoundary` to catch render errors.
- `NetworkStatusMonitor` listens for `online` and `offline` window events to alert the user of connectivity issues.
- API errors are caught and displayed using the `ErrorContext` which triggers a global Snackbar alert.

## 🚀 Getting Started

### Prerequisites

- Node.js installed
- MongoDB installed and running (or a MongoDB Atlas URI)

### Installation

1.  **Clone the repository**

    ```bash
    git clone https://github.com/sthakri/meetly.git
    cd meetly
    ```

2.  **Setup Backend**

    ```bash
    cd backend
    npm install
    # Copy the example environment file and add your MongoDB credentials
    cp .env.example .env
    # Edit .env and replace placeholders with your actual MongoDB Atlas credentials
    npm start
    ```

3.  **Setup Frontend**

    ```bash
    cd frontend
    npm install
    npm start
    ```

4.  **Access the App**
    Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📝 API Endpoints

### User Routes (`/api/v1/users`)

- `POST /login`: Authenticate a user.
- `POST /register`: Create a new user account.
- `POST /add_to_activity`: Record a meeting in user history.
- `GET /get_all_activity`: Retrieve user's meeting history.

### Guest Routes (`/api/v1/guest`)

- `POST /create`: Initialize a new guest session.
- `POST /validate`: Verify if a guest session is valid.
- `POST /end`: Terminate a guest session.
- `GET /active-sessions/:meetingCode`: List active sessions for a meeting.

---

_Built with ❤️ using React and Node.js_
