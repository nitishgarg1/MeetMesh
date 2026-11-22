import SocketIoClient from "socket.io-client";
import { createContext } from "react";

const WS_Server = "http://localhost:5500";

const SocketContext = createContext(null);

const socket = SocketIoClient(WS_Server);

export const SocketProvider = ({ children }) => {
    return (
        <SocketContext.Provider value={{ socket }}>
            {children}
        </SocketContext.Provider>
    );
};

export default SocketContext;