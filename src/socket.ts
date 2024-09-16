import io, { Socket } from 'socket.io-client'
import { ServerToClientEvents, ClientToServerEvents } from './types/socketTypes'

const hostname = window.location.hostname
// const port = process.env.PORT || 8000

// const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(`http://${hostname}:${port}`)
const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(`https://${hostname}`)

export default socket
