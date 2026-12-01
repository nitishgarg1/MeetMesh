import { createContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Peer from "peerjs";
import { v4 as UUIDv4 } from "uuid";
import { socket } from "../lib/socket";

export const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const navigate = useNavigate();
  const [peer, setPeer] = useState(null);
  const [stream, setStream] = useState(null);
  const [mediaError, setMediaError] = useState(null);

  // Create the PeerJS peer; only expose it once it is open (registered on the peer server)
  useEffect(() => {
    let active = true;
    const newPeer = new Peer(UUIDv4(), {
      host: import.meta.env.VITE_PEER_HOST ?? "localhost",
      port: Number(import.meta.env.VITE_PEER_PORT ?? 9000),
      path: "/myapp",
      secure: import.meta.env.VITE_PEER_SECURE === "true",
    });
    newPeer.on("open", () => {
      if (active) setPeer(newPeer);
    });

    return () => {
      active = false;
      newPeer.destroy();
      setPeer(null);
    };
  }, []);

  // Camera + microphone
  useEffect(() => {
    let active = true;
    let mediaStream = null;

    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((s) => {
        if (!active) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        mediaStream = s;
        setStream(s);
      })
      .catch((err) => {
        if (active) setMediaError(err);
      });

    return () => {
      active = false;
      mediaStream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Move to the room page when the server confirms creation
  useEffect(() => {
    const enterRoom = ({ roomId }) => navigate(`/room/${roomId}`);
    socket.on("room-created", enterRoom);
    return () => socket.off("room-created", enterRoom);
  }, []);

  return (
    <SocketContext.Provider value={{ socket, peer, stream, mediaError }}>
      {children}
    </SocketContext.Provider>
  );
};