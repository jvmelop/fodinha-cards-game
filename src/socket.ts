import io, { Socket } from 'socket.io-client'
import { ServerToClientEvents, ClientToServerEvents } from './types/socketTypes'

const hostname = window.location.hostname

const isDev =
  (typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production') ||
  hostname === 'localhost' ||
  hostname === '127.0.0.1'

const url = isDev ? `http://${hostname}:${process.env.REACT_APP_SERVER_PORT || '8000'}` : window.location.origin

const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(url)

export default socket
