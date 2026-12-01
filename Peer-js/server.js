import { PeerServer } from "peer";

PeerServer({
  port: Number(process.env.PORT) || 9000,
  path: "/myapp",
  proxied: true, // required behind Render's proxy
});