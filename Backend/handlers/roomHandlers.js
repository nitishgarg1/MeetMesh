import { v4 as UUIDv4 } from "uuid";

// roomId -> Set of peerIds
const rooms = new Map();

// top of roomHandlers.js
const scheduleCleanup = (roomId) => {
    setTimeout(() => {
      const room = rooms.get(roomId);
      if (room && room.size === 0) {
        rooms.delete(roomId);
        console.log("Room deleted:", roomId);
      }
    }, 60_000);
  };

const roomHandler = (socket) => {
  // Track which room/peer this socket belongs to, so we can clean up on disconnect
  let currentRoomId = null;
  let currentPeerId = null;

  const createRoom = () => {
    const roomId = UUIDv4();
    rooms.set(roomId, new Set());
    scheduleCleanup(roomId);
    socket.emit("room-created", { roomId });
    console.log("Room created:", roomId);
  };

  const joinRoom = ({ roomId, peerId }) => {
    const room = rooms.get(roomId);

    if (!room) {
      socket.emit("room-not-found", { roomId });
      return;
    }

    if (!peerId) return;

    socket.join(roomId);
    room.add(peerId);
    currentRoomId = roomId;
    currentPeerId = peerId;

    // Tell the joining user who is already in the room
    socket.emit("get-users", {
      roomId,
      participants: [...room].filter((id) => id !== peerId),
    });

    console.log(`Peer ${peerId} joined room ${roomId}`);
  };

  const ready = () => {
    if (!currentRoomId || !currentPeerId) return;
    // Tell everyone else a new peer is ready to be called
    socket.to(currentRoomId).emit("user-joined", { peerId: currentPeerId });
  };

  const leaveRoom = () => {
    if (!currentRoomId || !currentPeerId) return;

    const room = rooms.get(currentRoomId);
    if (room) {
      room.delete(currentPeerId);
      socket.to(currentRoomId).emit("user-disconnected", { peerId: currentPeerId });

      if (room.size === 0) {
        if (room.size === 0) scheduleCleanup(currentRoomId);
        rooms.delete(currentRoomId);
        console.log("Room deleted:", currentRoomId);
      }
    }

    socket.leave(currentRoomId);
    currentRoomId = null;
    currentPeerId = null;
  };

  socket.on("create-room", createRoom);
  socket.on("joined-room", joinRoom);
  socket.on("ready", ready);
  socket.on("leave-room", leaveRoom);
  socket.on("disconnect", leaveRoom);
};

export default roomHandler;