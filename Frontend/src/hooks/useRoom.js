import { useContext, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { SocketContext } from "../Context/SocketContext";
import { addPeer, removePeer, resetPeers } from "../store/peersSlice";
import { peerStreams } from "../lib/peerStreams";

export const useRoom = (roomId) => {
  const { socket, peer, stream } = useContext(SocketContext);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (!peer || !stream) return;

    const calls = new Map(); // peerId -> MediaConnection

    const removeRemote = (peerId) => {
      const call = calls.get(peerId);
      calls.delete(peerId);
      call?.close();
      peerStreams.delete(peerId);
      dispatch(removePeer(peerId));
    };

    const trackCall = (call) => {
      calls.set(call.peer, call);
      call.on("stream", (remoteStream) => {
        peerStreams.set(call.peer, remoteStream);
        dispatch(addPeer(call.peer));
      });
      call.on("close", () => removeRemote(call.peer));
      call.on("error", () => removeRemote(call.peer));
    };

    // Someone new joined: we call them
    const onUserJoined = ({ peerId }) => trackCall(peer.call(peerId, stream));

    // Someone called us: answer with our stream
    const onCall = (call) => {
      call.answer(stream);
      trackCall(call);
    };

    const onUserDisconnected = ({ peerId }) => removeRemote(peerId);
    const onRoomNotFound = () => navigate("/", { replace: true });

    socket.on("user-joined", onUserJoined);
    socket.on("user-disconnected", onUserDisconnected);
    socket.on("room-not-found", onRoomNotFound);
    peer.on("call", onCall);

    // Listeners are in place, now announce ourselves (order is guaranteed on one socket)
    socket.emit("joined-room", { roomId, peerId: peer.id });
    socket.emit("ready");

    return () => {
      socket.emit("leave-room");
      socket.off("user-joined", onUserJoined);
      socket.off("user-disconnected", onUserDisconnected);
      socket.off("room-not-found", onRoomNotFound);
      peer.off("call", onCall);
      [...calls.keys()].forEach(removeRemote);
      peerStreams.clear();
      dispatch(resetPeers());
    };
  }, [roomId, peer, stream, socket, dispatch, navigate]);
};