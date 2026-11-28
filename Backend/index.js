import express from "express";
import PORT from "./config/serverConfig.js";
import { Server } from "socket.io";
import http from "http";
import cors from "cors";
import roomHandler from "./handlers/roomHandlers.js";


const app = express();

app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

io.on("connection", (socket) => {
    console.log("New user connected:", socket.id);
    roomHandler(socket);
    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });
server.listen(PORT, () => {
    console.log(`Server is up at port ${PORT}`);
});