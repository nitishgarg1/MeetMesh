import { Socket } from "socket.io";
import { v4 as UUIDv4 } from "uuid";

const rooms ={};
const roomHandler = (socket) => {

    const createRoom = () => {
        const roomId = UUIDv4(); // this will be our unique room id in which multiple connection will exchange data
        socket.join(roomId); // we will make the socket connection enter a new room
        rooms[roomId] = [];
        socket.emit("room-created", { roomId }); // we will emit an event from server side that socket connection has been added to a room
        console.log("Room created with id", roomId)
    }

    const joinedRoom = ({ roomId ,peerId}) => {
        console.log("joined room called", rooms, roomId, peerId);
        if(rooms[roomId]) {
            // If the given roomId exist in the in memory db
            console.log("New user has joined room", roomId, "with peer id as", peerId);
            // the moment new user joins, add the peerId to the key of roomId
            rooms[roomId].push(peerId);
            console.log("added peer to room", rooms);
            socket.join(roomId); // make the user join the socket room


            // below event is for logging purpose
            socket.emit("get-users", {
                roomId,
                participants: rooms[roomId]
            });
        }
    }


    // When to call the above two function ? 


    // We will call the above two function when the client will emit events top create room and join room
    socket.on("create-room", createRoom);
    socket.on("joined-room", joinedRoom);


}

export default roomHandler;