import { useContext } from "react";
import { SocketContext } from "../Context/SocketContext";

const CreateRoom = () => {
  const { socket } = useContext(SocketContext);

  return (
    <button className="btn btn-primary btn-lg" onClick={() => socket.emit("create-room")}>
      Start a new meeting
    </button>
  );
};

export default CreateRoom;