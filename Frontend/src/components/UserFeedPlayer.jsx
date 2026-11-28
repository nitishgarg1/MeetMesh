import { useEffect, useRef } from "react";

const UserFeedPlayer = ({ stream, muted = false, label }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) videoRef.current.srcObject = stream ?? null;
  }, [stream]);

  return (
    <div className="relative aspect-video overflow-hidden rounded-box bg-base-300 shadow">
      <video
        ref={videoRef}
        muted={muted}
        autoPlay
        playsInline
        className="h-full w-full object-cover"
      />
      {label && (
        <span className="badge badge-neutral absolute bottom-2 left-2">{label}</span>
      )}
    </div>
  );
};

export default UserFeedPlayer;