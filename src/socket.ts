import io, { Socket } from "socket.io-client"

import { ClientToServerEvents, ServerToClientEvents } from "./types/socketTypes"

const port = process.env.REACT_APP_SERVER_PORT || "8000"

// In production the server url will be the same as the client
const url = process.env.NODE_ENV === "production" ? window.location.origin : `http://localhost:${port}`

const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(url)

export default socket
