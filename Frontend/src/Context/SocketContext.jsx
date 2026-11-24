import SocketIoClient from "socket.io-client";

import { createContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const WS_Server = "http://localhost:5500";


export const SocketContext = createContext(null);
const socket=SocketIoClient(WS_Server);
// const socket = SocketIoClient(WS_Server, {
//     withCredentials: false,
//     transports: ["polling", "websocket"]
// });



export const SocketProvider= ({ children }) => {

    const navigate = useNavigate(); // will help to programatically handle navigation
    useEffect(() => {

        const enterRoom = ({ roomId}) => {
            navigate(`/room/${roomId}`); 
        }



        // we will transfer the user to the room page when we collect an event of room-created from server
        socket.on("room-created", enterRoom);
    }, []);

    return (
        <SocketContext.Provider value={{ socket }}>
            {children}
        </SocketContext.Provider>
    );        

}