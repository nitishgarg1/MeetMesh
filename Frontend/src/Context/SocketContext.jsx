import SocketIoClient from "socket.io-client";
import { createContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Peer from "peerjs";
import { v4 as UUIDv4 } from "uuid";
const WS_Server = "http://localhost:5500";


export const SocketContext = createContext(null);
const socket=SocketIoClient(WS_Server);
// const socket = SocketIoClient(WS_Server, {
//     withCredentials: false,
//     transports: ["polling", "websocket"]
// });



export const SocketProvider= ({ children }) => {

    const navigate = useNavigate(); // will help to programatically handle navigation
    const [user, setUser] = useState(); // new peer user
    const [stream, setStream] = useState();

   
    const fetchUserFeed = async () => {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true});
        setStream(stream);
    } 
    useEffect(() => {

        const userId = UUIDv4();
        const newPeer = new Peer(userId);

        setUser(newPeer);
        fetchUserFeed();
        const enterRoom = ({ roomId}) => {
            navigate(`/room/${roomId}`); 
        }



        // we will transfer the user to the room page when we collect an event of room-created from server
        socket.on("room-created", enterRoom);
        return () => {
            socket.off("room-created", enterRoom);
        };
    }, []);

    return (
        <SocketContext.Provider value={{ socket,user,stream }}>
            {children}
        </SocketContext.Provider>
    );        

}