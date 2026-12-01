# MeetMesh – Real-Time Video Meetings

A full-stack WebRTC application where a user creates a meeting room with one click, shares the invite link, and anyone who opens it joins a live video and audio call. Rooms and join events are handled by a Socket.IO signaling server, calls are set up with PeerJS, and the video itself travels directly between browsers in a peer-to-peer mesh, so no media passes through the servers.

**Live demo:** https://meetmesh-2.onrender.com

> **Note:** This project is deployed on Render's free tier. The backend and the PeerJS server may spin down after inactivity. The first request can take 50 seconds or more while they start. Please wait for them to wake up before retrying. Rooms are stored in server memory, so they are also lost when the backend sleeps or restarts.

---

## Why this project

Joining a video meeting usually means creating an account, installing an app or waiting for a host to admit you. MeetMesh keeps it to a link:

- Using **one-click room creation**, so a meeting exists as soon as you press the button and the invite link is the room.
- Using **peer-to-peer mesh calls**, so video and audio go straight from browser to browser and never pass through your server.
- Splitting responsibilities between two servers: **Socket.IO** decides who is in which room, and **PeerJS** only helps two browsers connect to each other.
- Following one simple rule for calls: **whoever was already in the room calls the newcomer, and the newcomer answers**, so every pair of users connects exactly once.
- Making the newcomer send `ready` only **after** its call listeners are attached, so an incoming call is never missed.
- Cleaning up properly: leaving a room closes every call, stops listeners and clears the stored streams.
- Keeping live `MediaStream` objects **outside Redux**, because streams are not serializable. Redux stores only the participant ids.
- Expiring rooms that nobody joins within 60 seconds, so abandoned rooms do not pile up in memory.

---

## Architecture and overall flow

```mermaid
flowchart LR
    A[React + Redux frontend] -- Socket.IO events --> B[Express + Socket.IO server]
    A -- peer id registration, call setup --> C[PeerJS server]
    A <-. WebRTC video and audio .-> D[Other participants' browsers]
```

**How a user moves through the app**

1. **Open the app (`/`)**: The shared `SocketProvider` connects the Socket.IO client, registers a PeerJS peer with a random id, and asks for camera and microphone access. These are created once and reused across pages.
2. **Create a room**: Clicking **Start a new meeting** emits `create-room`. The backend generates a UUID, stores an empty room, starts a 60-second expiry timer and replies with `room-created`. The frontend navigates to `/room/<roomId>`.
3. **Join the room**: Once the peer and the camera stream are ready, `useRoom` attaches its listeners, then emits `joined-room` with the room id and the peer id, followed by `ready`.
4. **Announce the newcomer**: On `ready`, the backend sends `user-joined` with the newcomer's peer id to everyone else in the room.
5. **Call the newcomer**: Each existing participant calls that peer id with `peer.call(peerId, stream)`. The newcomer answers with `call.answer(stream)`.
6. **Show the video**: When a remote stream arrives, it is saved in a `peerStreams` map and the peer id is added to Redux. The room page renders one tile per peer id.
7. **Leave the room**: Leaving (or closing the tab) emits `leave-room` or disconnects the socket. The backend removes the peer, sends `user-disconnected` to the others, and every browser removes that tile and closes the call.
8. 
**Backend modules**

| Module | Responsibility |
|---|---|
| `index.js` | Express app, HTTP server and Socket.IO setup |
| `config/serverConfig.js` | Loads `PORT` from the environment |
| `handlers/roomHandlers.js` | Room events: create, join, ready and leave, plus the in-memory room store and expiry timer |

**Frontend modules**

| Module | Responsibility |
|---|---|
| `Context/SocketContext.jsx` | Creates the PeerJS peer, requests the camera and mic, and navigates to the room after `room-created` |
| `hooks/useRoom.js` | Joins the room, calls and answers peers, tracks calls and cleans up on leave |
| `store/peersSlice.js` | Redux slice holding the ids of the remote participants |
| `lib/peerStreams.js` | Map of `peerId -> MediaStream` kept outside Redux |
| `components/UserFeedPlayer.jsx` | Plays one `MediaStream` in a video tile |
| `pages/Room.jsx` | Room layout, invite link button and the tile grid |

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Redux Toolkit, React Router |
| Styling | Tailwind CSS, DaisyUI |
| Backend | Node.js, Express |
| Signaling | Socket.IO |
| Real-time media | WebRTC, PeerJS (self-hosted PeerJS server) |
| Identifiers | uuid |
| Deployment | Render (Backend and PeerJS Web Services, Frontend Static Site) |

---

## Project structure

```text
MeetMesh/
├── Backend/
│   ├── config/
│   │   └── serverConfig.js     # PORT from environment
│   ├── handlers/
│   │   └── roomHandlers.js     # create-room, joined-room, ready, leave-room
│   ├── index.js                # Express + Socket.IO server
│   ├── package.json
│   └── .env                    # Backend environment variables (not committed)
│
├── Peer-js/
│   ├── server.js               # PeerJS signaling server
│   └── package.json
│
├── Frontend/
│   ├── src/
│   │   ├── Context/
│   │   │   └── SocketContext.jsx   # socket, peer, camera stream
│   │   ├── hooks/
│   │   │   └── useRoom.js          # join the room and manage calls
│   │   ├── components/
│   │   │   ├── CreateRoom.jsx
│   │   │   └── UserFeedPlayer.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   └── Room.jsx
│   │   ├── store/
│   │   │   ├── store.js            # Redux store
│   │   │   └── peersSlice.js
│   │   ├── lib/
│   │   │   ├── socket.js           # Socket.IO client
│   │   │   └── peerStreams.js
│   │   ├── App.jsx                 # Routes
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .env                        # Frontend environment variables (not committed)
│
├── .gitignore
└── README.md
```

---

## Local setup

Start the **PeerJS server and the backend first**, then the frontend. You will use three terminals.

### Prerequisites

- **Node.js 18 or newer** and npm
- Git
- A browser with a camera and microphone. Camera access works on `localhost` and on HTTPS pages only.

### Step 1: Clone the repository

```bash
git clone https://github.com/nitishgarg1/MeetMesh.git
cd MeetMesh
```

---

## Part 1: PeerJS server

### 1.1 Install dependencies

```bash
cd Peer-js
npm install
```

### 1.2 Start the server

```bash
npm start
```

The PeerJS server runs on **http://localhost:9000** with the path `/myapp`. To check it, open `http://localhost:9000/myapp` in a browser. A small JSON response means it is running.

Keep this terminal running and open a new one for the backend.

---

## Part 2: Backend

### 2.1 Install dependencies

```bash
cd Backend
npm install
```

### 2.2 Create `Backend/.env`

Create a file named `.env` inside the `Backend/` folder. Never commit this file to GitHub.

```env
PORT=5500
```

`PORT` is optional locally. If it is not set, the server uses `5500`. On Render, the platform sets it for you.

### 2.3 Start the backend

From the `Backend/` directory:

```bash
npm start
```

Or, with auto-restart during development:

```bash
npx nodemon index.js
```

The backend runs on **http://localhost:5500**. The terminal should show:

```text
Server is up at port 5500
```

Keep this terminal running and open a new one for the frontend.

---

## Part 3: Frontend

Do this only after the PeerJS server and the backend are running.

### 3.1 Install dependencies

```bash
cd Frontend
npm install
```

### 3.2 Create `Frontend/.env`

Create a file named `.env` inside the `Frontend/` folder:

```env
VITE_WS_SERVER=http://localhost:5500
VITE_PEER_HOST=localhost
VITE_PEER_PORT=9000
VITE_PEER_SECURE=false
```

For production, set these in your hosting environment:

```env
VITE_WS_SERVER=https://your-backend-service.onrender.com
VITE_PEER_HOST=your-peer-service.onrender.com
VITE_PEER_PORT=443
VITE_PEER_SECURE=true
```

**Important:**

- `VITE_PEER_HOST` must be the bare host name: **no** `https://` and **no** trailing `/`.
- `VITE_WS_SERVER` must point to the Socket.IO backend, not to the PeerJS service.
- Every variable name must start with `VITE_`. Vite reads environment variables at build time, so restart the dev server or redeploy after changing them.

### 3.3 Start the frontend

```bash
npm run dev
```

Open **http://localhost:5173**.

**Try the full flow:**

1. Click **Start a new meeting** and allow camera and microphone access.
2. Click **Copy invite link**.
3. Open the link in a second tab, a private window or another browser, and allow the camera there as well.
4. Both tabs now show each other's video next to their own "You" tile. Open a third tab to add one more participant.

The app provides:

- A home page with a single **Start a new meeting** button.
- A room page that shows your own video (muted) and one tile per remote participant.
- A **Copy invite link** button.
- An alert when camera or microphone access fails.
- A "Waiting for others to join..." message while you are alone.

## Socket.IO events

There is no REST API. The backend only exposes Socket.IO events.

| Event | Direction | Payload | Description |
|---|---|---|---|
| `create-room` | client to server | none | Create a new empty room |
| `room-created` | server to client | `{ roomId }` | Sent to the creator only |
| `joined-room` | client to server | `{ roomId, peerId }` | Join an existing room |
| `get-users` | server to client | `{ roomId, participants }` | Peer ids already in the room, sent to the joiner |
| `ready` | client to server | none | The newcomer can now receive calls |
| `user-joined` | server to client | `{ peerId }` | Sent to everyone else in the room |
| `user-disconnected` | server to client | `{ peerId }` | A participant left the room |
| `room-not-found` | server to client | `{ roomId }` | The room does not exist or has expired |
| `leave-room` | client to server | none | Leave the current room |
| `disconnect` | client to server | none | Socket closed, same cleanup as `leave-room` |

The server keeps rooms in memory as `roomId -> Set of peerIds`. A room that nobody joins within 30 seconds is removed, and a room is also removed when its last participant leaves.
---

## Author

Built by **Nitish Garg** ([@nitishgarg1](https://github.com/nitishgarg1)).
