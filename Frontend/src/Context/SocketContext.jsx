import SocketIoClient from "socket.io-client";
import { createContext, useEffect, useState,useReducer } from "react";
import { useNavigate } from "react-router-dom";
import Peer from "peerjs";
import { v4 as UUIDv4 } from "uuid";
const WS_Server = "http://localhost:5500";
import { peerReducer } from "../Reducers/peerReducer";
import { addPeerAction } from "../Actions/peerAction";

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
    const [peers, dispatch] = useReducer(peerReducer, {});
   
    const fetchUserFeed = async () => {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true});
        setStream(stream);
    } 
    const fetchParticipantList = ({roomId, participants}) => {
        console.log("Fetched room participants");
        console.log(roomId, participants);
    }
    useEffect(() => {

        const userId = UUIDv4();
        const newPeer = new Peer(userId,{
            host: "localhost",
            port: 9000,
            path: "/myapp"
        });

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

    useEffect(() => {
        if(!user || !stream) return;

        socket.on("user-joined", ({peerId}) => {
            const call = user.call(peerId, stream);
            console.log("Calling the new peer", peerId);
            call.on("stream", () => {
                dispatch(addPeerAction(peerId, stream));
            })
        })

        user.on("call", (call) => {
            // what to do when other peers on the group call you when u joined
            console.log("receiving a call");
            call.answer(stream);
            call.on("stream", () => {
                dispatch(addPeerAction(call.peer, stream));
            })
        })

        socket.emit("ready");
    },[user,stream])
    return (
        <SocketContext.Provider value={{ socket,user,stream,peers }}>
            {children}
        </SocketContext.Provider>
    );        

}