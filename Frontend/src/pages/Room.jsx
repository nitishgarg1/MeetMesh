import { useContext, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { SocketContext } from "../Context/SocketContext";
import { useRoom } from "../hooks/useRoom";
import { peerStreams } from "../lib/peerStreams";
import UserFeedPlayer from "../components/UserFeedPlayer.jsx";

const Room = () => {
  const { id } = useParams();
  const { stream, mediaError } = useContext(SocketContext);
  const peerIds = useSelector((state) => state.peers.ids);
  const [copied, setCopied] = useState(false);

  useRoom(id);

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="min-h-screen bg-base-200 p-4">
      <div className="navbar mb-4 rounded-box bg-base-100 shadow">
        <div className="flex-1 gap-2 px-2">
          <span className="font-semibold">Room</span>
          <span className="badge badge-ghost font-mono">{id}</span>
        </div>
        <button className="btn btn-primary btn-sm" onClick={copyLink}>
          {copied ? "Copied!" : "Copy invite link"}
        </button>
      </div>

      {mediaError && (
        <div role="alert" className="alert alert-error mb-4">
          <span>Could not access camera or microphone: {mediaError.message}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <UserFeedPlayer stream={stream} muted label="You" />
        {peerIds.map((peerId) => (
          <UserFeedPlayer
            key={peerId}
            stream={peerStreams.get(peerId)}
            label={peerId.slice(0, 6)}
          />
        ))}
      </div>

      {peerIds.length === 0 && (
        <p className="mt-6 text-center opacity-60">Waiting for others to join...</p>
      )}
    </div>
  );
};

export default Room;