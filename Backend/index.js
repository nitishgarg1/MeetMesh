import express from "express";
import PORT from "./config/serverConfig.js";
import { Server } from "socket.io";
import http from "http";
import cors from "cors";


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
    console.log("New user connected");

    socket.on("disconnect", () => {
        console.log("User disconnected");
    })
})

server.listen(PORT, () => {
    console.log(`Server is up at port ${PORT}`);
});